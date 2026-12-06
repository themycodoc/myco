import { prisma } from "@/lib/prisma";
import type { PricedVariant, CouponInput } from "@/lib/pricing";

/** Startassortiment: gebruikt door de seed, en als vangnet als de database even niet bereikbaar is. */
export const DEFAULT_VARIANTS: ReadonlyArray<Omit<PricedVariant, "id"> & { sort: number }> = [
  { sku: "1x", name: "Proberen", label: "1 zak · 150 g · 30 cups", bags: 1, priceCents: 3495, compareAtCents: null, active: true, sort: 1 },
  { sku: "2x", name: "Duo", label: "2 zakken · 300 g · 60 cups", bags: 2, priceCents: 5995, compareAtCents: 6990, active: true, sort: 2 },
  { sku: "3x", name: "Trio", label: "3 zakken · 450 g · 90 cups", bags: 3, priceCents: 7995, compareAtCents: 10485, active: true, sort: 3 },
];

export type Catalog = { variants: PricedVariant[]; stockBags: number; fromDatabase: boolean };

/** Voor pagina's: valt terug op het startassortiment zodat de site blijft werken. */
export async function getCatalog(): Promise<Catalog> {
  try {
    const [variants, inventory] = await Promise.all([
      prisma.variant.findMany({ where: { active: true }, orderBy: { sort: "asc" } }),
      prisma.inventory.findUnique({ where: { id: "main" } }),
    ]);
    if (variants.length) return { variants, stockBags: inventory?.bags ?? 0, fromDatabase: true };
  } catch (error) {
    console.error("[catalog] database niet bereikbaar, startassortiment getoond", error);
  }
  return { variants: DEFAULT_VARIANTS.map((v) => ({ ...v, id: v.sku })), stockBags: 1, fromDatabase: false };
}

/** Voor de checkout: alleen echte databasegegevens, anders een fout. */
export async function getCatalogStrict(): Promise<{ variants: PricedVariant[]; stockBags: number }> {
  const [variants, inventory] = await Promise.all([
    prisma.variant.findMany({ where: { active: true }, orderBy: { sort: "asc" } }),
    prisma.inventory.findUnique({ where: { id: "main" } }),
  ]);
  return { variants, stockBags: inventory?.bags ?? 0 };
}

export function normalizeCouponCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 32);
}

export type CouponLookup = { ok: true; coupon: CouponInput } | { ok: false; error: string };

export async function findCoupon(raw: string | null | undefined): Promise<CouponLookup | null> {
  const code = normalizeCouponCode(raw ?? "");
  if (!code) return null;
  const c = await prisma.coupon.findUnique({ where: { code } });
  if (!c || !c.active) return { ok: false, error: "Deze kortingscode is niet geldig." };
  if (c.expiresAt && c.expiresAt < new Date()) return { ok: false, error: "Deze kortingscode is verlopen." };
  if (c.maxUses !== null && c.uses >= c.maxUses) return { ok: false, error: "Deze kortingscode is niet meer beschikbaar." };
  return { ok: true, coupon: { code: c.code, percent: c.percent, minSubtotalCents: c.minSubtotalCents } };
}
