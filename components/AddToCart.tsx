"use client";

import type { ReactNode } from "react";
import { useCart } from "@/components/CartProvider";

export function AddToCart({ sku, className, children }: { sku: string; className?: string; children: ReactNode }) {
  const cart = useCart();
  if (!cart.inStock) {
    return (
      <button type="button" className={className} disabled>
        Tijdelijk uitverkocht
      </button>
    );
  }
  return (
    <button type="button" className={className} onClick={() => cart.add(sku, 1)}>
      {children}
    </button>
  );
}
