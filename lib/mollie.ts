import { centsToMollieValue } from "@/lib/money";

/**
 * Kleine Mollie-client op de REST-API (v2). We gebruiken alleen "betaling
 * aanmaken" en "betaling ophalen", dus een SDK is niet nodig.
 */

const API = "https://api.mollie.com/v2";

export type MollieAmount = { currency: string; value: string };

export type MolliePayment = {
  id: string;
  status: string;
  amount: MollieAmount;
  method: string | null;
  paidAt?: string | null;
  authorizedAt?: string | null;
  amountRefunded?: MollieAmount | null;
  amountChargedBack?: MollieAmount | null;
  metadata: { orderId?: string } | null;
  _links?: { checkout?: { href: string } | null };
};

export class MollieError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "MollieError";
  }
}

export function mollieConfigured(): boolean {
  return /^(test|live)_[A-Za-z0-9]{20,}$/.test(process.env.MOLLIE_API_KEY ?? "");
}

export function mollieIsLive(): boolean {
  return (process.env.MOLLIE_API_KEY ?? "").startsWith("live_");
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const key = process.env.MOLLIE_API_KEY;
  if (!key) throw new MollieError("MOLLIE_API_KEY ontbreekt", 0);
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = (await res.json()) as { detail?: string; title?: string };
      detail = body.detail ?? body.title ?? detail;
    } catch {
      // geen JSON-body
    }
    throw new MollieError(`Mollie ${res.status}: ${detail}`, res.status);
  }
  return (await res.json()) as T;
}

export type PaymentLine = {
  description: string;
  quantity: number;
  unitCents: number;
  totalCents: number;
  vatCents: number;
  type: "physical" | "shipping_fee" | "discount";
};

export type CreatePaymentInput = {
  amountCents: number;
  description: string;
  redirectUrl: string;
  cancelUrl?: string;
  webhookUrl?: string;
  orderId: string;
  vatRatePercent: number;
  lines: PaymentLine[];
  billing: { givenName: string; familyName: string; email: string; streetAndNumber: string; postalCode: string; city: string; country: string };
};

function paymentBody(input: CreatePaymentInput, withDetails: boolean): Record<string, unknown> {
  const amount = (cents: number): MollieAmount => ({ currency: "EUR", value: centsToMollieValue(cents) });
  return {
    amount: amount(input.amountCents),
    description: input.description,
    redirectUrl: input.redirectUrl,
    ...(input.cancelUrl ? { cancelUrl: input.cancelUrl } : {}),
    ...(input.webhookUrl ? { webhookUrl: input.webhookUrl } : {}),
    metadata: { orderId: input.orderId },
    locale: input.billing.country === "BE" ? "nl_BE" : "nl_NL",
    ...(withDetails
      ? {
          billingAddress: input.billing,
          shippingAddress: input.billing,
          lines: input.lines.map((l) => ({
            type: l.type,
            description: l.description,
            quantity: l.quantity,
            unitPrice: amount(l.unitCents),
            totalAmount: amount(l.totalCents),
            vatRate: input.vatRatePercent.toFixed(2),
            vatAmount: amount(l.vatCents),
          })),
        }
      : {}),
  };
}

/**
 * Maakt de betaling aan. Orderregels en adres gaan mee zodat ook achteraf
 * betalen (Klarna e.d.) werkt; weigert Mollie die details (422), dan proberen
 * we het zonder — de klant kan dan nog steeds met iDEAL/kaart betalen.
 */
export async function createPayment(input: CreatePaymentInput): Promise<MolliePayment> {
  try {
    return await request<MolliePayment>("/payments", { method: "POST", body: JSON.stringify(paymentBody(input, true)) });
  } catch (error) {
    if (!(error instanceof MollieError) || error.status !== 422) throw error;
    console.warn("[mollie] betaling met orderregels geweigerd, opnieuw zonder:", error.message);
    return request<MolliePayment>("/payments", { method: "POST", body: JSON.stringify(paymentBody(input, false)) });
  }
}

export function getPayment(id: string): Promise<MolliePayment> {
  return request<MolliePayment>(`/payments/${encodeURIComponent(id)}`);
}

export function isMollieNotFound(error: unknown): boolean {
  return error instanceof MollieError && error.status === 404;
}

export const MOLLIE_PAYMENT_ID = /^tr_[A-Za-z0-9]{6,40}$/;
