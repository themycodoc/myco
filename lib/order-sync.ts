import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getPayment, type MolliePayment } from "@/lib/mollie";
import { mollieValueToCents } from "@/lib/money";
import { PAID_LIKE } from "@/lib/orders";
import { sendOrderConfirmation, sendOwnerNewOrder } from "@/lib/email";

export type OrderStatus = "open" | "paid" | "failed" | "canceled" | "expired" | "partially_refunded" | "refunded" | "review";

/** Wat we van een betaling nodig hebben (Mollie, of de lokale testbetaling). */
export type PaymentSnapshot = {
  id: string;
  status: string;
  amountCents: number | null;
  currency: string | null;
  method: string | null;
  paidAt: Date | null;
  refundedCents: number;
};

export function snapshotFromMollie(payment: MolliePayment): PaymentSnapshot {
  const paid = payment.paidAt ?? payment.authorizedAt ?? null;
  const back = (value: string | undefined) => {
    const cents = mollieValueToCents(value);
    return Number.isFinite(cents) && cents > 0 ? cents : 0;
  };
  return {
    id: payment.id,
    status: payment.status,
    amountCents: payment.amount?.value ? mollieValueToCents(payment.amount.value) : null,
    currency: payment.amount?.currency ?? null,
    method: typeof payment.method === "string" ? payment.method : null,
    paidAt: paid ? new Date(paid) : null,
    refundedCents: back(payment.amountRefunded?.value) + back(payment.amountChargedBack?.value),
  };
}

export function mapStatus(status: string): OrderStatus {
  switch (status) {
    case "paid":
    // Achteraf betalen bevestigt eerst als 'authorized': voor ons is dat verkocht.
    case "authorized":
      return "paid";
    case "failed":
      return "failed";
    case "canceled":
      return "canceled";
    case "expired":
      return "expired";
    default:
      return "open";
  }
}

export function refundStatus(totalCents: number, refundedCents: number): "refunded" | "partially_refunded" | null {
  if (refundedCents <= 0) return null;
  return refundedCents >= totalCents ? "refunded" : "partially_refunded";
}

/** Reden waarom een betaling niet bij de order past, of null als alles klopt. */
export function paymentMismatch(order: { totalCents: number; molliePaymentId: string | null }, payment: PaymentSnapshot): string | null {
  if (order.molliePaymentId && order.molliePaymentId !== payment.id) return "ander payment-id";
  if (payment.currency && payment.currency !== "EUR") return `valuta ${payment.currency}`;
  if (payment.amountCents !== null && payment.amountCents !== order.totalCents) return `bedrag ${payment.amountCents} ≠ ${order.totalCents}`;
  return null;
}

type SyncOptions = {
  /** revalidatePath mag niet tijdens het renderen van een pagina; de bedankpagina zet dit uit. */
  revalidate?: boolean;
};

function refresh(opts: SyncOptions): void {
  if (opts.revalidate === false) return;
  try {
    revalidatePath("/", "layout");
  } catch {
    // buiten een request-context (script/test): niets te verversen
  }
}

/**
 * Verwerkt de actuele betaalstatus op de order. Idempotent: webhook,
 * bedankpagina en cron mogen dit tegelijk aanroepen. De overgang naar
 * 'paid' boekt precies één keer de voorraad af en verstuurt de bevestiging.
 */
export async function applyPayment(orderId: string, payment: PaymentSnapshot, opts: SyncOptions = {}): Promise<OrderStatus | null> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return null;

  const next = mapStatus(payment.status);
  const refund = refundStatus(order.totalCents, payment.refundedCents);

  // Eenmaal betaald blijft betaald; alleen een terugbetaling volgt nog.
  if (PAID_LIKE.has(order.status)) {
    const target: OrderStatus = refund ?? "paid";
    if (order.status !== target) {
      await prisma.order.updateMany({ where: { id: order.id, status: order.status }, data: { status: target } });
      if (refund) console.warn(`[order] ${order.orderNumber}: ${target} in Mollie (voorraad niet automatisch teruggeboekt)`);
    }
    return target;
  }

  if (order.status === "review") return "review";
  if (order.status === next) return next;

  if (next !== "paid") {
    await prisma.order.updateMany({ where: { id: order.id, status: { notIn: [...PAID_LIKE] } }, data: { status: next } });
    return next;
  }

  const mismatch = paymentMismatch(order, payment);
  if (mismatch) {
    console.error(`[order] ${order.orderNumber}: betaling past niet bij order (${mismatch})`);
    await prisma.order.updateMany({ where: { id: order.id, status: "open" }, data: { status: "review" } });
    return "review";
  }

  const bags = order.items.reduce((sum, item) => sum + item.bags * item.quantity, 0);
  const result = await prisma.$transaction(async (tx) => {
    const claim = await tx.order.updateMany({
      where: { id: order.id, status: { notIn: [...PAID_LIKE, "review"] } },
      data: { status: "paid", paidAt: payment.paidAt ?? new Date(), paymentMethod: payment.method, molliePaymentId: order.molliePaymentId ?? payment.id },
    });
    if (claim.count !== 1) return { claimed: false, oversold: false };

    // Afboeken met ondergrens: nooit negatief. Te weinig voorraad = overselling.
    const dec = await tx.inventory.updateMany({ where: { id: "main", bags: { gte: bags } }, data: { bags: { decrement: bags } } });
    if (dec.count === 0) await tx.inventory.updateMany({ where: { id: "main" }, data: { bags: 0 } });
    if (order.discountCode) await tx.coupon.updateMany({ where: { code: order.discountCode }, data: { uses: { increment: 1 } } });
    return { claimed: true, oversold: dec.count === 0 };
  });

  if (!result.claimed) return "paid";
  if (result.oversold) console.error(`[order] ${order.orderNumber}: betaald maar voorraad was te laag — handmatig opvolgen`);

  refresh(opts);
  await sendPendingConfirmation(order.id);

  if (refund) await prisma.order.updateMany({ where: { id: order.id, status: "paid" }, data: { status: refund } });
  return refund ?? "paid";
}

/** Haalt de betaling op bij Mollie en verwerkt die. Gooit bij Mollie-/databasefouten. */
export async function syncOrderByPaymentId(paymentId: string, opts: SyncOptions = {}): Promise<OrderStatus | null> {
  const payment = await getPayment(paymentId);
  const orderId = payment.metadata?.orderId;
  if (!orderId) return null;
  return applyPayment(orderId, snapshotFromMollie(payment), opts);
}

/**
 * Verstuurt de bevestiging precies één keer: confirmationSentAt wordt eerst
 * geclaimd en bij een mislukte mail weer vrijgegeven, zodat de cron het later
 * opnieuw probeert.
 */
export async function sendPendingConfirmation(orderId: string): Promise<boolean> {
  const claim = await prisma.order.updateMany({
    where: { id: orderId, confirmationSentAt: null, status: { in: [...PAID_LIKE] } },
    data: { confirmationSentAt: new Date() },
  });
  if (claim.count !== 1) return false;
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return false;
  const sent = await sendOrderConfirmation(order);
  if (!sent) {
    await prisma.order.update({ where: { id: orderId }, data: { confirmationSentAt: null } });
    return false;
  }
  await sendOwnerNewOrder(order);
  return true;
}
