import { shipping, product } from "@/lib/shop-config";
import { vatFromGrossCents } from "@/lib/money";

export type PricedVariant = {
  id: string;
  sku: string;
  name: string;
  label: string;
  bags: number;
  priceCents: number;
  compareAtCents: number | null;
  active: boolean;
};

export type CartLineInput = { sku: string; quantity: number };

export type CouponInput = { code: string; percent: number; minSubtotalCents: number };

export type PricedLine = {
  variantId: string;
  sku: string;
  name: string;
  label: string;
  bags: number;
  quantity: number;
  unitCents: number;
  totalCents: number;
  compareTotalCents: number | null;
};

export type PricedCart = {
  lines: PricedLine[];
  bags: number;
  subtotalCents: number;
  discountCents: number;
  discountCode: string | null;
  shippingCents: number;
  totalCents: number;
  vatCents: number;
};

export type PricingResult = { ok: true; cart: PricedCart } | { ok: false; error: string };

export function shippingFor(goodsCents: number): number {
  if (goodsCents <= 0) return 0;
  return goodsCents >= shipping.freeFromCents ? 0 : shipping.costCents;
}

/**
 * Rekent een winkelwagen door. Puur (geen database): de aanroeper levert de
 * actuele pakketten, de kortingscode en de voorraad aan. De checkout gebruikt
 * dit server-side; prijzen uit de browser worden nooit vertrouwd.
 */
export function priceCart(
  variants: ReadonlyArray<PricedVariant>,
  items: ReadonlyArray<CartLineInput>,
  coupon: CouponInput | null = null,
  stockBags: number | null = null,
): PricingResult {
  if (!items.length) return { ok: false, error: "Je winkelmand is leeg." };

  const bySku = new Map(variants.filter((v) => v.active).map((v) => [v.sku, v]));
  const merged = new Map<string, number>();
  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) return { ok: false, error: "Ongeldig aantal." };
    merged.set(item.sku, (merged.get(item.sku) ?? 0) + item.quantity);
  }

  const lines: PricedLine[] = [];
  for (const [sku, quantity] of merged) {
    const v = bySku.get(sku);
    if (!v) return { ok: false, error: "Een product in je winkelmand is niet meer beschikbaar." };
    if (quantity > product.maxPerLine) return { ok: false, error: `Maximaal ${product.maxPerLine} per pakket per bestelling.` };
    lines.push({
      variantId: v.id,
      sku: v.sku,
      name: v.name,
      label: v.label,
      bags: v.bags,
      quantity,
      unitCents: v.priceCents,
      totalCents: v.priceCents * quantity,
      compareTotalCents: v.compareAtCents && v.compareAtCents > v.priceCents ? v.compareAtCents * quantity : null,
    });
  }

  const bags = lines.reduce((sum, l) => sum + l.bags * l.quantity, 0);
  if (stockBags !== null) {
    if (stockBags <= 0) return { ok: false, error: "Mushroom Koffie is tijdelijk uitverkocht." };
    if (bags > stockBags) return { ok: false, error: `Er zijn nog ${stockBags} zakken op voorraad. Pas je bestelling aan.` };
  }

  const subtotalCents = lines.reduce((sum, l) => sum + l.totalCents, 0);
  const applies = coupon !== null && subtotalCents >= coupon.minSubtotalCents && coupon.percent > 0 && coupon.percent <= 100;
  const discountCents = applies ? Math.round((subtotalCents * coupon.percent) / 100) : 0;
  const goodsCents = subtotalCents - discountCents;
  const shippingCents = shippingFor(goodsCents);
  const totalCents = goodsCents + shippingCents;

  return {
    ok: true,
    cart: {
      lines,
      bags,
      subtotalCents,
      discountCents,
      discountCode: applies ? coupon.code : null,
      shippingCents,
      totalCents,
      vatCents: vatFromGrossCents(totalCents, shipping.vatRatePercent),
    },
  };
}
