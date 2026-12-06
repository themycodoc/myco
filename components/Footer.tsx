import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Logo } from "@/components/Header";
import { business, legalDisclaimer, product } from "@/lib/shop-config";

export function Footer() {
  const year = new Date().getFullYear();
  const socials = [
    { href: business.socials.instagram, label: "Instagram", icon: "ig" as const },
    { href: business.socials.tiktok, label: "TikTok", icon: "tt" as const },
    { href: business.socials.facebook, label: "Facebook", icon: "fb" as const },
  ].filter((s) => s.href);
  const address = [business.legalName, [business.street, [business.zipCode, business.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")].filter(Boolean);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link href="/" className="logo">
              <Logo />
            </Link>
            <p className="footer__about">Instant Arabica koffie met 7 zorgvuldig geselecteerde functionele paddenstoelen. Meer dan alleen koffie.</p>
            {socials.length > 0 && (
              <div className="socials">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} aria-label={s.label} rel="noopener noreferrer" target="_blank">
                    <Icon name={s.icon} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              <li><Link href={`/${product.slug}`}>Mushroom Koffie 7-in-1</Link></li>
              <li><Link href={`/${product.slug}?pakket=2x`}>Duo-pack</Link></li>
              <li><Link href={`/${product.slug}?pakket=3x`}>Trio-pack</Link></li>
              <li><Link href={`/${product.slug}#reviews`}>Reviews</Link></li>
            </ul>
          </div>
          <div>
            <h4>Ontdek</h4>
            <ul>
              <li><Link href="/over-ons">Ons verhaal</Link></li>
              <li><Link href="/#paddenstoelen">De 7 paddenstoelen</Link></li>
              <li><Link href="/#bereiden">Bereiding</Link></li>
              <li><Link href="/veelgestelde-vragen">Veelgestelde vragen</Link></li>
            </ul>
          </div>
          <div>
            <h4>Service</h4>
            <ul>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/verzending-en-retour">Verzending &amp; retour</Link></li>
              <li><Link href="/algemene-voorwaarden">Algemene voorwaarden</Link></li>
              <li><Link href="/privacy">Privacy &amp; cookies</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <span>
            © {year} {business.name}
            {address.length > 0 ? ` · ${address.join(" · ")}` : ""}
            {business.kvk ? ` · KvK ${business.kvk}` : ""}
            {business.vatNumber ? ` · Btw ${business.vatNumber}` : ""}
          </span>
          <div className="pay-icons" aria-label="Betaalmethoden">
            <span>iDEAL</span>
            <span>Bancontact</span>
            <span>Creditcard</span>
          </div>
        </div>
        <p className="disclaimer">{legalDisclaimer}</p>
      </div>
    </footer>
  );
}
