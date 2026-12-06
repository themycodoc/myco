import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCart, type PricedVariant } from "../lib/pricing";
import { centsToMollieValue, formatEuro, mollieValueToCents, vatFromGrossCents } from "../lib/money";
import { mapStatus, paymentMismatch, refundStatus } from "../lib/order-sync";
import { generateOrderNumber, generateToken, TOKEN_PATTERN } from "../lib/orders";

const variants: PricedVariant[] = [
  { id: "a", sku: "1x", name: "Proberen", label: "1 zak", bags: 1, priceCents: 2995, compareAtCents: null, active: true },
  { id: "b", sku: "2x", name: "Duo", label: "2 zakken", bags: 2, priceCents: 5495, compareAtCents: 5990, active: true },
  { id: "c", sku: "3x", name: "Trio", label: "3 zakken", bags: 3, priceCents: 7495, compareAtCents: 8985, active: false },
];

function cart(...args: Parameters<typeof priceCart>) {
  const result = priceCart(...args);
  assert.ok(result.ok, result.ok ? "" : result.error);
  return result.cart;
}

test("één zak: verzendkosten onder de gratis-grens", () => {
  const c = cart(variants, [{ sku: "1x", quantity: 1 }]);
  assert.equal(c.subtotalCents, 2995);
  assert.equal(c.shippingCents, 495);
  assert.equal(c.totalCents, 3490);
  assert.equal(c.vatCents, vatFromGrossCents(3490, 9));
});

test("duo: gratis verzending en van-prijs", () => {
  const c = cart(variants, [{ sku: "2x", quantity: 1 }]);
  assert.equal(c.shippingCents, 0);
  assert.equal(c.totalCents, 5495);
  assert.equal(c.lines[0]?.compareTotalCents, 5990);
  assert.equal(c.bags, 2);
});

test("kortingscode telt mee voor de gratis-verzendgrens", () => {
  const coupon = { code: "WELKOM10", percent: 10, minSubtotalCents: 0 };
  // 2 × €29,95 = €59,90 → −€5,99 = €53,91 → gratis verzending
  const c = cart(variants, [{ sku: "1x", quantity: 2 }], coupon);
  assert.equal(c.discountCents, 599);
  assert.equal(c.discountCode, "WELKOM10");
  assert.equal(c.shippingCents, 0);
  assert.equal(c.totalCents, 5391);
  // 1 × €29,95 → −€3,00 (afgerond) = €26,95 → wel verzendkosten
  const small = cart(variants, [{ sku: "1x", quantity: 1 }], coupon);
  assert.equal(small.discountCents, 300);
  assert.equal(small.totalCents, 2995 - 300 + 495);
});

test("kortingscode onder het minimumbedrag wordt niet toegepast", () => {
  const c = cart(variants, [{ sku: "1x", quantity: 1 }], { code: "GROOT", percent: 20, minSubtotalCents: 5000 });
  assert.equal(c.discountCents, 0);
  assert.equal(c.discountCode, null);
});

test("dubbele regels worden samengevoegd", () => {
  const c = cart(variants, [{ sku: "1x", quantity: 1 }, { sku: "1x", quantity: 2 }]);
  assert.equal(c.lines.length, 1);
  assert.equal(c.lines[0]?.quantity, 3);
});

test("weigert onbekende, inactieve en te grote bestellingen", () => {
  assert.equal(priceCart(variants, []).ok, false);
  assert.equal(priceCart(variants, [{ sku: "9x", quantity: 1 }]).ok, false);
  assert.equal(priceCart(variants, [{ sku: "3x", quantity: 1 }]).ok, false, "inactief pakket");
  assert.equal(priceCart(variants, [{ sku: "1x", quantity: 0 }]).ok, false);
  assert.equal(priceCart(variants, [{ sku: "1x", quantity: 1.5 }]).ok, false);
  assert.equal(priceCart(variants, [{ sku: "1x", quantity: 11 }]).ok, false);
});

test("voorraad: uitverkocht en te weinig zakken", () => {
  assert.equal(priceCart(variants, [{ sku: "1x", quantity: 1 }], null, 0).ok, false);
  assert.equal(priceCart(variants, [{ sku: "2x", quantity: 2 }], null, 3).ok, false);
  assert.equal(priceCart(variants, [{ sku: "2x", quantity: 2 }], null, 4).ok, true);
});

test("geldbedragen", () => {
  assert.equal(formatEuro(2995), "€29,95");
  assert.equal(formatEuro(100000), "€1.000,00");
  assert.equal(centsToMollieValue(2995), "29.95");
  assert.equal(centsToMollieValue(500), "5.00");
  assert.equal(centsToMollieValue(-599), "-5.99");
  assert.equal(mollieValueToCents("29.95"), 2995);
  assert.equal(mollieValueToCents("5.5"), 550);
  assert.equal(mollieValueToCents("74"), 7400);
  assert.ok(Number.isNaN(mollieValueToCents("abc")));
  assert.equal(vatFromGrossCents(10900, 9), 900);
});

test("betaalstatus", () => {
  assert.equal(mapStatus("paid"), "paid");
  assert.equal(mapStatus("authorized"), "paid");
  assert.equal(mapStatus("pending"), "open");
  assert.equal(mapStatus("expired"), "expired");
  assert.equal(refundStatus(5000, 0), null);
  assert.equal(refundStatus(5000, 1000), "partially_refunded");
  assert.equal(refundStatus(5000, 5000), "refunded");
});

test("betaling moet bij de bestelling passen", () => {
  const order = { totalCents: 5495, molliePaymentId: "tr_abc123" };
  const base = { id: "tr_abc123", status: "paid", amountCents: 5495, currency: "EUR", method: "ideal", paidAt: null, refundedCents: 0 };
  assert.equal(paymentMismatch(order, base), null);
  assert.ok(paymentMismatch(order, { ...base, amountCents: 100 }), "te laag bedrag");
  assert.ok(paymentMismatch(order, { ...base, currency: "USD" }), "andere valuta");
  assert.ok(paymentMismatch(order, { ...base, id: "tr_other99" }), "ander payment-id");
});

test("ordernummers en tokens", () => {
  assert.match(generateOrderNumber(new Date("2026-12-03T10:00:00Z")), /^MD-261203-[2-9A-HJ-NP-Z]{5}$/);
  // 23:30 UTC op 31 december is in Nederland al 1 januari.
  assert.match(generateOrderNumber(new Date("2026-12-31T23:30:00Z")), /^MD-270101-/);
  assert.match(generateToken(), TOKEN_PATTERN);
  assert.notEqual(generateToken(), generateToken());
});
