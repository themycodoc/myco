"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { shippingFor, type PricedVariant } from "@/lib/pricing";
import { product } from "@/lib/shop-config";

export type CartItem = { sku: string; qty: number };

export type CartLine = { variant: PricedVariant; qty: number; totalCents: number; compareTotalCents: number | null };

type CartContextValue = {
  ready: boolean;
  items: CartItem[];
  lines: CartLine[];
  count: number;
  subtotalCents: number;
  shippingCents: number;
  variants: PricedVariant[];
  inStock: boolean;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (sku: string, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "mycodoc_cart_v2";
const CartContext = createContext<CartContextValue | null>(null);

function sanitize(raw: unknown, skus: Set<string>): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const out = new Map<string, number>();
  for (const entry of raw) {
    const sku = (entry as CartItem | null)?.sku;
    const qty = Math.floor(Number((entry as CartItem | null)?.qty));
    if (typeof sku !== "string" || !skus.has(sku) || !(qty > 0)) continue;
    out.set(sku, Math.min(product.maxPerLine, (out.get(sku) ?? 0) + qty));
  }
  return [...out].map(([sku, qty]) => ({ sku, qty }));
}

export function CartProvider({ variants, inStock, children }: { variants: PricedVariant[]; inStock: boolean; children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const skus = useMemo(() => new Set(variants.map((v) => v.sku)), [variants]);

  useEffect(() => {
    const read = () => {
      try {
        setItems(sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"), skus));
      } catch {
        setItems([]);
      }
    };
    read();
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) read();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [skus]);

  const update = useCallback((fn: (current: CartItem[]) => CartItem[]) => {
    setItems((current) => {
      const next = fn(current);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // opslag vol of geblokkeerd: de winkelmand werkt dan alleen in dit tabblad
      }
      return next;
    });
  }, []);

  const add = useCallback(
    (sku: string, qty = 1) => {
      update((current) => {
        const found = current.find((i) => i.sku === sku);
        if (!found) return [...current, { sku, qty: Math.min(product.maxPerLine, qty) }];
        return current.map((i) => (i.sku === sku ? { ...i, qty: Math.min(product.maxPerLine, i.qty + qty) } : i));
      });
      setOpen(true);
    },
    [update],
  );

  const setQty = useCallback(
    (sku: string, qty: number) => update((current) => (qty <= 0 ? current.filter((i) => i.sku !== sku) : current.map((i) => (i.sku === sku ? { ...i, qty: Math.min(product.maxPerLine, qty) } : i)))),
    [update],
  );
  const remove = useCallback((sku: string) => update((current) => current.filter((i) => i.sku !== sku)), [update]);
  const clear = useCallback(() => update(() => []), [update]);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const lines: CartLine[] = [];
    for (const item of items) {
      const variant = variants.find((v) => v.sku === item.sku);
      if (!variant) continue;
      lines.push({
        variant,
        qty: item.qty,
        totalCents: variant.priceCents * item.qty,
        compareTotalCents: variant.compareAtCents && variant.compareAtCents > variant.priceCents ? variant.compareAtCents * item.qty : null,
      });
    }
    const subtotalCents = lines.reduce((sum, l) => sum + l.totalCents, 0);
    return {
      ready,
      items,
      lines,
      count: lines.reduce((sum, l) => sum + l.qty, 0),
      subtotalCents,
      shippingCents: shippingFor(subtotalCents),
      variants,
      inStock,
      isOpen,
      open,
      close,
      add,
      setQty,
      remove,
      clear,
    };
  }, [items, variants, inStock, ready, isOpen, open, close, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart moet binnen CartProvider gebruikt worden");
  return ctx;
}
