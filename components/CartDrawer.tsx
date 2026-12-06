"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import pouch from "@/public/images/pouch-front.jpg";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { formatEuro } from "@/lib/money";
import { shipping, product } from "@/lib/shop-config";

export function CartDrawer() {
  const cart = useCart();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const { isOpen, close } = cart;

  useEffect(() => close(), [pathname, close]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  const left = shipping.freeFromCents - cart.subtotalCents;
  const pct = Math.min(100, (cart.subtotalCents / shipping.freeFromCents) * 100);

  return (
    <>
      <div className={`overlay${isOpen ? " is-open" : ""}`} onClick={close} aria-hidden="true" />
      <aside className={`drawer${isOpen ? " is-open" : ""}`} aria-label="Winkelmand" aria-hidden={!isOpen} role="dialog" aria-modal="true">
        <div className="drawer__head">
          <h3>Winkelmand</h3>
          <button type="button" className="icon-btn" aria-label="Sluiten" onClick={close} ref={closeRef}>
            <Icon name="close" />
          </button>
        </div>

        {cart.lines.length > 0 && (
          <div className="ship-bar">
            {left > 0 ? (
              <>
                Nog <b>{formatEuro(left)}</b> tot gratis verzending
              </>
            ) : (
              <>
                Je bestelling wordt <b>gratis verzonden</b>
              </>
            )}
            <div className="ship-bar__track">
              <div className="ship-bar__fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <div className="drawer__body">
          {cart.lines.length === 0 ? (
            <div className="drawer__empty">
              <Icon name="bag" />
              <p>Je winkelmand is nog leeg.</p>
              <Link href={`/${product.slug}`} className="btn" onClick={close}>
                Ontdek de koffie <Icon name="arrow" />
              </Link>
            </div>
          ) : (
            cart.lines.map((line) => (
              <div className="line" key={line.variant.sku}>
                <div className="line__img">
                  <Image src={pouch} alt="" sizes="78px" style={{ height: "86%", width: "auto" }} />
                </div>
                <div>
                  <h4>{product.name}</h4>
                  <div className="line__meta">{line.variant.label}</div>
                  <div className="qty" role="group" aria-label="Aantal">
                    <button type="button" aria-label="Minder" onClick={() => cart.setQty(line.variant.sku, line.qty - 1)}>
                      −
                    </button>
                    <span aria-live="polite">{line.qty}</span>
                    <button type="button" aria-label="Meer" disabled={line.qty >= product.maxPerLine} onClick={() => cart.setQty(line.variant.sku, line.qty + 1)}>
                      +
                    </button>
                  </div>
                </div>
                <div className="line__price">
                  {line.compareTotalCents ? <s>{formatEuro(line.compareTotalCents)}</s> : null}
                  {formatEuro(line.totalCents)}
                  <br />
                  <button type="button" className="line__remove" onClick={() => cart.remove(line.variant.sku)}>
                    Verwijder
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.lines.length > 0 && (
          <div className="drawer__foot">
            <div className="drawer__row">
              <span>Subtotaal</span>
              <span>{formatEuro(cart.subtotalCents)}</span>
            </div>
            <div className="drawer__row">
              <span>Verzending</span>
              <span>{cart.shippingCents === 0 ? "Gratis" : formatEuro(cart.shippingCents)}</span>
            </div>
            <div className="drawer__row drawer__row--total">
              <span>Totaal</span>
              <span>{formatEuro(cart.subtotalCents + cart.shippingCents)}</span>
            </div>
            <Link href="/checkout" className="btn btn--block btn--lg" onClick={close}>
              Afrekenen <Icon name="arrow" />
            </Link>
            <p className="drawer__note">Prijzen incl. btw · veilig betalen via Mollie</p>
          </div>
        )}
      </aside>
    </>
  );
}
