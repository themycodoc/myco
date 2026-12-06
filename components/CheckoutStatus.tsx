"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useCart } from "@/components/CartProvider";

/** Leegt de winkelmand zodra de bestelling betaald is. */
export function ClearCart() {
  const { ready, clear, items } = useCart();
  const done = useRef(false);
  useEffect(() => {
    if (!ready || done.current) return;
    done.current = true;
    if (items.length) clear();
  }, [ready, clear, items.length]);
  return null;
}

/** Ververst de pagina een paar keer zolang de betaling nog niet bevestigd is. */
export function AutoRefresh({ everyMs = 4000, times = 12 }: { everyMs?: number; times?: number }) {
  const router = useRouter();
  useEffect(() => {
    let count = 0;
    const timer = setInterval(() => {
      count += 1;
      router.refresh();
      if (count >= times) clearInterval(timer);
    }, everyMs);
    return () => clearInterval(timer);
  }, [router, everyMs, times]);
  return null;
}
