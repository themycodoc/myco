"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import pouch from "@/public/images/pouch-front.jpg";
import { useCart } from "@/components/CartProvider";
import { formatEuro } from "@/lib/money";
import { product, shipping } from "@/lib/shop-config";
import type { PricedVariant } from "@/lib/pricing";

const BADGES: Record<number, { text: string; color?: string }> = { 2: { text: "Populair" }, 3: { text: "Voordeel", color: "var(--bark)" } };

function bagsLabel(bags: number): string {
  return `${bags} ${bags === 1 ? "zak" : "zakken"}`;
}

export function BuyBox({ variants }: { variants: PricedVariant[] }) {
  const cart = useCart();
  const [sku, setSku] = useState(variants[0]?.sku ?? "");
  const [qty, setQty] = useState(1);
  const [sticky, setSticky] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Voorselectie via ?pakket=2x (links uit footer/advertenties).
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("pakket");
    if (wanted && variants.some((v) => v.sku === wanted)) setSku(wanted);
  }, [variants]);

  // Kleine koopbalk onderin zodra de hoofdknop uit beeld is.
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => setSticky(!!entry && !entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const variant = variants.find((v) => v.sku === sku) ?? variants[0];
  if (!variant) return <p className="notice notice--warn">Dit product is op dit moment niet te bestellen.</p>;

  const total = variant.priceCents * qty;
  const compare = variant.compareAtCents && variant.compareAtCents > variant.priceCents ? variant.compareAtCents : null;
  const perCup = Math.round(variant.priceCents / (variant.bags * product.cupsPerBag));
  const add = () => cart.add(variant.sku, qty);

  return (
    <>
      <div className="pdp__price">
        <strong>{formatEuro(variant.priceCents)}</strong>
        {compare ? <s>{formatEuro(compare)}</s> : null}
        {compare ? <span className="save">Bespaar {formatEuro(compare - variant.priceCents)}</span> : null}
      </div>
      <div className="pdp__tax">
        {formatEuro(perCup)} per kop · incl. btw · {variant.priceCents >= shipping.freeFromCents ? "gratis verzending" : `verzending ${formatEuro(shipping.costCents)}`}
      </div>

      <div className="pdp__chips">
        <span className="chip">{product.gramsPerBag} g · {product.cupsPerBag} cups</span>
        <span className="chip">Instant Arabica</span>
        <span className="chip">7 paddenstoelen</span>
        <span className="chip">Zonder toegevoegde suikers</span>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="opt-label" style={{ width: "100%" }}>
            Kies je pakket <span>{bagsLabel(variant.bags)}</span>
          </legend>
          <div className="options options--3">
            {variants.map((v) => {
              const badge = BADGES[v.bags];
              const save = v.compareAtCents && v.compareAtCents > v.priceCents ? Math.round((1 - v.priceCents / v.compareAtCents) * 100) : 0;
              return (
                <div className="opt" key={v.sku}>
                  {badge ? (
                    <span className="opt__badge" style={badge.color ? { background: badge.color } : undefined}>
                      {badge.text}
                    </span>
                  ) : null}
                  <input type="radio" name="pakket" id={`pakket-${v.sku}`} value={v.sku} checked={v.sku === variant.sku} onChange={() => setSku(v.sku)} />
                  <label htmlFor={`pakket-${v.sku}`}>
                    <span className="opt__title">{bagsLabel(v.bags)}</span>
                    <span className="opt__price">
                      {formatEuro(v.priceCents)}
                      {save ? <s>{formatEuro(v.compareAtCents ?? 0)}</s> : null}
                      {save ? <em>−{save}%</em> : null}
                    </span>
                    <span className="opt__desc">
                      {v.bags * product.cupsPerBag} cups · {formatEuro(Math.round(v.priceCents / (v.bags * product.cupsPerBag)))} per kop
                    </span>
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="buy-row">
          <div className="qty" role="group" aria-label="Aantal">
            <button type="button" aria-label="Minder" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              −
            </button>
            <span aria-live="polite">{qty}</span>
            <button type="button" aria-label="Meer" onClick={() => setQty((q) => Math.min(product.maxPerLine, q + 1))}>
              +
            </button>
          </div>
          <button type="submit" className="btn btn--lg" ref={buttonRef} disabled={!cart.inStock}>
            {cart.inStock ? <>In winkelmand — {formatEuro(total)}</> : "Tijdelijk uitverkocht"}
          </button>
        </div>
        <div className={`stock${cart.inStock ? "" : " stock--out"}`}>
          <i /> {cart.inStock ? `Op voorraad · ${shipping.deliveryPromise.toLowerCase()}` : "Tijdelijk uitverkocht — binnenkort weer leverbaar"}
        </div>
      </form>

      {cart.inStock ? (
        <div className={`sticky-buy${sticky ? " is-show" : ""}`} aria-hidden={!sticky}>
          <div className="container">
            <div className="sticky-buy__prod">
              <Image src={pouch} alt="" sizes="40px" style={{ width: 40, height: "auto" }} />
              <div>
                <b>{product.name}</b>
                <span>
                  {bagsLabel(variant.bags)}
                  {qty > 1 ? ` · ×${qty}` : ""}
                </span>
              </div>
            </div>
            <button type="button" className="btn" onClick={add} tabIndex={sticky ? 0 : -1}>
              In winkelmand — {formatEuro(total)}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
