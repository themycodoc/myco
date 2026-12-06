"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { formatEuro } from "@/lib/money";
import { shipping, product } from "@/lib/shop-config";

const NAV = [
  { href: `/${product.slug}`, label: "Shop" },
  { href: "/#paddenstoelen", label: "De 7 paddenstoelen" },
  { href: "/over-ons", label: "Ons verhaal" },
  { href: "/veelgestelde-vragen", label: "FAQ" },
] as const;

export function Logo() {
  return (
    <>
      <Icon name="logo" />
      <span className="logo__text">
        The Myco Doc<small>MUSHROOM KOFFIE</small>
      </span>
    </>
  );
}

export function Header() {
  const pathname = usePathname();
  const cart = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <div className="announce">
        Gratis verzending vanaf <strong>{formatEuro(shipping.freeFromCents)}</strong>
        <span className="announce__extra"> · {shipping.deliveryPromise}</span>
      </div>
      <header className={`header${scrolled ? " is-scrolled" : ""}`}>
        <div className="container header__inner">
          <nav className="nav" aria-label="Hoofdmenu">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className={pathname === item.href ? "is-active" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>
          <button type="button" className="icon-btn menu-toggle" aria-label="Menu openen" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <Icon name="menu" />
          </button>
          <Link href="/" className="logo" aria-label="The Myco Doc — home">
            <Logo />
          </Link>
          <div className="header__actions">
            <Link href="/contact" className="icon-btn hide-sm" aria-label="Klantenservice">
              <Icon name="user" />
            </Link>
            <button type="button" className="icon-btn" aria-label={`Winkelmand openen, ${cart.count} ${cart.count === 1 ? "artikel" : "artikelen"}`} onClick={cart.open}>
              <Icon name="bag" />
              <span className={`cart-count${cart.ready && cart.count > 0 ? " has-items" : ""}`} key={cart.count}>
                {cart.count}
              </span>
            </button>
          </div>
        </div>
      </header>
      <div className={`mobile-nav${menuOpen ? " is-open" : ""}`} aria-hidden={!menuOpen}>
        <button type="button" className="icon-btn" aria-label="Menu sluiten" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
          <Icon name="close" />
        </button>
        {[{ href: "/", label: "Home" }, ...NAV, { href: "/contact", label: "Contact" }].map((item) => (
          <Link key={item.href} href={item.href} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>
            {item.label}
          </Link>
        ))}
      </div>
    </>
  );
}
