"use server";

import { createHash } from "node:crypto";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { findCoupon, getCatalogStrict } from "@/lib/catalog";
import { priceCart, type PricedCart } from "@/lib/pricing";
import { generateOrderNumber, generateToken } from "@/lib/orders";
import { createPayment, mollieConfigured, type PaymentLine } from "@/lib/mollie";
import { vatFromGrossCents } from "@/lib/money";
import { rateLimitIp } from "@/lib/rate-limit";
import { baseUrl, isPublicUrl } from "@/lib/base-url";
import { business, product, shipping } from "@/lib/shop-config";
import { sendNewsletterConfirm } from "@/lib/email";

const itemsSchema = z
  .array(z.object({ sku: z.string().min(1).max(20), quantity: z.number().int().min(1).max(product.maxPerLine) }))
  .min(1)
  .max(10);

export type QuoteResult = { ok: true; cart: PricedCart; couponError: string | null } | { ok: false; error: string };

/** Actuele prijs van de winkelmand, door de server berekend (voor het overzicht in de checkout). */
export async function quoteCart(rawItems: unknown, rawCode: string | null): Promise<QuoteResult> {
  const items = itemsSchema.safeParse(rawItems);
  if (!items.success) return { ok: false, error: "Je winkelmand is leeg." };
  try {
    const [{ variants, stockBags }, coupon] = await Promise.all([getCatalogStrict(), findCoupon(rawCode)]);
    const priced = priceCart(variants, items.data, coupon?.ok ? coupon.coupon : null, stockBags);
    if (!priced.ok) return priced;
    let couponError = coupon && !coupon.ok ? coupon.error : null;
    if (coupon?.ok && !priced.cart.discountCode) couponError = "Deze kortingscode geldt niet voor dit bedrag.";
    return { ok: true, cart: priced.cart, couponError };
  } catch (error) {
    console.error("[checkout] quote", error);
    return { ok: false, error: "De prijzen konden niet worden opgehaald. Probeer het opnieuw." };
  }
}

const POSTCODE = { NL: /^\d{4}\s?[A-Za-z]{2}$/, BE: /^\d{4}$/ } as const;

const customerSchema = z
  .object({
    firstName: z.string().trim().min(2, "Vul je voornaam in.").max(60),
    lastName: z.string().trim().min(2, "Vul je achternaam in.").max(60),
    email: z.string().trim().toLowerCase().email("Vul een geldig e-mailadres in.").max(120),
    phone: z.string().trim().max(30).regex(/^[0-9+()\s-]*$/, "Gebruik alleen cijfers.").default(""),
    street: z.string().trim().min(2, "Vul je straat in.").max(120),
    houseNumber: z.string().trim().min(1, "Vul je huisnummer in.").max(12),
    zipCode: z.string().trim().min(4, "Vul je postcode in.").max(10),
    city: z.string().trim().min(2, "Vul je woonplaats in.").max(80),
    country: z.enum(["NL", "BE"]),
  })
  .superRefine((c, ctx) => {
    if (!POSTCODE[c.country].test(c.zipCode)) {
      ctx.addIssue({ code: "custom", path: ["zipCode"], message: c.country === "BE" ? "Ongeldige postcode (4 cijfers)." : "Ongeldige postcode (bv. 1234 AB)." });
    }
  });

const checkoutSchema = z.object({
  customer: customerSchema,
  items: itemsSchema,
  couponCode: z.string().max(40).nullable().default(null),
  expectedTotalCents: z.number().int().nonnegative(),
  acceptTerms: z.literal(true, "Ga akkoord met de algemene voorwaarden om te bestellen."),
  newsletter: z.boolean().default(false),
  idempotencyKey: z.string().uuid(),
  website: z.string().max(200).default(""),
});

export type CheckoutResult =
  | { ok: true; url: string }
  | { ok: false; code: "INVALID"; message: string; fields: Record<string, string> }
  | { ok: false; code: "PRICE_CHANGED" | "ERROR"; message: string };

const fail = (message: string): CheckoutResult => ({ ok: false, code: "ERROR", message });
const PAYMENT_FAILED = `De betaling kon niet worden gestart. Probeer het opnieuw of mail ons op ${business.email}.`;

function fingerprint(data: z.infer<typeof checkoutSchema>): string {
  const c = data.customer;
  const canonical = JSON.stringify({
    items: [...data.items].sort((a, b) => a.sku.localeCompare(b.sku)).map((i) => [i.sku, i.quantity]),
    customer: [c.firstName, c.lastName, c.email, c.phone, c.street, c.houseNumber, c.zipCode.toUpperCase().replace(/\s+/g, ""), c.city, c.country],
    coupon: data.couponCode?.trim().toUpperCase() ?? "",
  });
  return createHash("sha256").update(canonical).digest("hex");
}

function isUniqueViolation(error: unknown, field?: string): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") return false;
  if (!field) return true;
  const target = (error.meta as { target?: unknown } | undefined)?.target;
  return Array.isArray(target) ? target.includes(field) : typeof target === "string" && target.includes(field);
}

function paymentLines(cart: PricedCart): PaymentLine[] {
  const vat = (cents: number) => vatFromGrossCents(cents, shipping.vatRatePercent);
  const lines: PaymentLine[] = cart.lines.map((l) => ({
    type: "physical",
    description: `${product.name} — ${l.label}`,
    quantity: l.quantity,
    unitCents: l.unitCents,
    totalCents: l.totalCents,
    vatCents: vat(l.totalCents),
  }));
  if (cart.discountCents > 0) {
    lines.push({ type: "discount", description: `Korting ${cart.discountCode ?? ""}`.trim(), quantity: 1, unitCents: -cart.discountCents, totalCents: -cart.discountCents, vatCents: -vat(cart.discountCents) });
  }
  if (cart.shippingCents > 0) {
    lines.push({ type: "shipping_fee", description: "Verzending", quantity: 1, unitCents: cart.shippingCents, totalCents: cart.shippingCents, vatCents: vat(cart.shippingCents) });
  }
  return lines;
}

/**
 * Plaatst de bestelling en start de betaling. Alle bedragen worden hier
 * opnieuw uit de database berekend; de browser levert alleen wát er besteld
 * wordt. Geeft de URL terug waar de klant betaalt.
 */
export async function createCheckout(input: unknown): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] === "customer" ? String(issue.path[1]) : String(issue.path[0]);
      fields[key] ??= issue.message;
    }
    return { ok: false, code: "INVALID", message: "Controleer de gemarkeerde velden.", fields };
  }
  const data = parsed.data;
  // Honeypot: echte klanten zien dit veld niet.
  if (data.website) return fail(PAYMENT_FAILED);
  if (!(await rateLimitIp("checkout", 12, 10 * 60_000))) return fail("Te veel pogingen achter elkaar. Wacht een paar minuten en probeer het opnieuw.");

  let cart: PricedCart;
  try {
    const [{ variants, stockBags }, coupon] = await Promise.all([getCatalogStrict(), findCoupon(data.couponCode)]);
    if (coupon && !coupon.ok) return { ok: false, code: "PRICE_CHANGED", message: coupon.error };
    const priced = priceCart(variants, data.items, coupon?.ok ? coupon.coupon : null, stockBags);
    if (!priced.ok) return { ok: false, code: "PRICE_CHANGED", message: priced.error };
    cart = priced.cart;
  } catch (error) {
    console.error("[checkout] prijsberekening", error);
    return fail("Je bestelling kon niet worden verwerkt. Probeer het opnieuw.");
  }
  if (cart.totalCents !== data.expectedTotalCents) {
    return { ok: false, code: "PRICE_CHANGED", message: "De prijs van je bestelling is gewijzigd. Controleer het nieuwe totaal en bevestig opnieuw." };
  }

  const print = fingerprint(data);

  // Dubbele klik of retry: dezelfde sleutel én inhoud → dezelfde betaling.
  // Is de inhoud intussen gewijzigd of de oude poging mislukt, dan wordt het
  // een nieuwe order zonder sleutel — nooit een oude betaling hergebruiken.
  let idempotencyKey: string | null = data.idempotencyKey;
  const existing = await prisma.order.findUnique({ where: { idempotencyKey: data.idempotencyKey } });
  if (existing) {
    if (existing.fingerprint === print && existing.status === "open" && existing.mollieCheckoutUrl) return { ok: true, url: existing.mollieCheckoutUrl };
    idempotencyKey = null;
  }

  let order;
  try {
    for (let attempt = 0; ; attempt++) {
      try {
        order = await prisma.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            publicToken: generateToken(),
            subtotalCents: cart.subtotalCents,
            discountCents: cart.discountCents,
            discountCode: cart.discountCode,
            shippingCents: cart.shippingCents,
            totalCents: cart.totalCents,
            vatCents: cart.vatCents,
            idempotencyKey,
            fingerprint: print,
            ...data.customer,
            zipCode: data.customer.zipCode.toUpperCase(),
            items: { create: cart.lines.map((l) => ({ variantId: l.variantId, name: `${product.name} — ${l.label}`, bags: l.bags, quantity: l.quantity, unitCents: l.unitCents })) },
          },
        });
        break;
      } catch (error) {
        // Botsing op ordernummer/token is toeval: één keer opnieuw. Op de sleutel niet.
        if (attempt === 0 && isUniqueViolation(error) && !isUniqueViolation(error, "idempotencyKey")) continue;
        throw error;
      }
    }
  } catch (error) {
    if (isUniqueViolation(error, "idempotencyKey")) return fail("Je bestelling wordt al verwerkt. Wacht een moment.");
    console.error("[checkout] order opslaan", error);
    return fail(`We konden je bestelling niet opslaan. Probeer het opnieuw of mail ons op ${business.email}.`);
  }

  if (data.newsletter) {
    try {
      const token = generateToken();
      const sub = await prisma.newsletterSubscriber.findUnique({ where: { email: order.email } });
      if (!sub?.confirmedAt || sub.unsubscribedAt) {
        await prisma.newsletterSubscriber.upsert({ where: { email: order.email }, update: { token, confirmedAt: null, unsubscribedAt: null }, create: { email: order.email, token } });
        await sendNewsletterConfirm(order.email, token);
      }
    } catch (error) {
      console.error("[checkout] nieuwsbrief", error);
    }
  }

  const base = await baseUrl();
  const returnUrl = `${base}/checkout/afgerond?t=${order.publicToken}`;

  if (!mollieConfigured()) {
    // Zonder Mollie-sleutel kun je lokaal de hele flow doorlopen met een testbetaling.
    if (process.env.NODE_ENV !== "production") {
      const url = `${base}/checkout/test-betaling?t=${order.publicToken}`;
      await prisma.order.update({ where: { id: order.id }, data: { mollieCheckoutUrl: url } });
      return { ok: true, url };
    }
    console.error("[checkout] MOLLIE_API_KEY ontbreekt of is ongeldig");
    await prisma.order.update({ where: { id: order.id }, data: { status: "failed" } });
    return fail(PAYMENT_FAILED);
  }

  try {
    const payment = await createPayment({
      amountCents: cart.totalCents,
      description: `Bestelling ${order.orderNumber} — ${business.name}`,
      redirectUrl: returnUrl,
      cancelUrl: returnUrl,
      webhookUrl: isPublicUrl(base) ? `${base}/api/webhooks/mollie` : undefined,
      orderId: order.id,
      vatRatePercent: shipping.vatRatePercent,
      lines: paymentLines(cart),
      billing: {
        givenName: order.firstName,
        familyName: order.lastName,
        email: order.email,
        streetAndNumber: `${order.street} ${order.houseNumber}`,
        postalCode: order.zipCode,
        city: order.city,
        country: order.country,
      },
    });
    const url = payment._links?.checkout?.href;
    if (!url) throw new Error("Mollie gaf geen checkout-URL terug");
    await prisma.order.update({ where: { id: order.id }, data: { molliePaymentId: payment.id, mollieCheckoutUrl: url } });
    return { ok: true, url };
  } catch (error) {
    console.error("[checkout] Mollie", error);
    await prisma.order.update({ where: { id: order.id }, data: { status: "failed" } }).catch(() => undefined);
    return fail(PAYMENT_FAILED);
  }
}
