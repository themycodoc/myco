import Image from "next/image";
import pouch from "@/public/images/pouch-front.jpg";
import { Icon } from "@/components/Icons";
import { AddToCart } from "@/components/AddToCart";
import { formatEuro } from "@/lib/money";
import { product, shipping } from "@/lib/shop-config";
import type { PricedVariant } from "@/lib/pricing";

const TAGS: Record<number, { text: string; color?: string }> = { 2: { text: "Meest gekozen" }, 3: { text: "Beste deal", color: "var(--bark)" } };

function perks(v: PricedVariant): string[] {
  const out = [v.priceCents >= shipping.freeFromCents ? "Gratis verzending" : `${product.gramsPerBag} g hersluitbare zak`];
  if (v.compareAtCents && v.compareAtCents > v.priceCents) out.push(`Bespaar ${formatEuro(v.compareAtCents - v.priceCents)}`);
  out.push(v.bags === 1 ? "Ideaal om te ontdekken" : `${v.bags} maanden dagelijks genieten`);
  return out;
}

export function BundleCards({ variants }: { variants: PricedVariant[] }) {
  const popular = variants.find((v) => v.bags === 2)?.sku;
  return (
    <div className="bundles">
      {variants.map((v, index) => {
        const tag = TAGS[v.bags];
        const isPop = v.sku === popular;
        return (
          <article className={`bundle reveal${isPop ? " bundle--pop" : ""}`} data-delay={index || undefined} key={v.sku}>
            {tag ? (
              <span className="bundle__tag" style={tag.color ? { background: tag.color } : undefined}>
                {tag.text}
              </span>
            ) : null}
            <div className="bundle__img">
              {Array.from({ length: Math.min(v.bags, 3) }, (_, i) => (
                <Image key={i} src={pouch} alt={i === 0 ? `${v.bags} ${v.bags === 1 ? "zak" : "zakken"} Mushroom Koffie` : ""} sizes="160px" />
              ))}
            </div>
            <h3>{v.name}</h3>
            <div className="muted">
              {v.bags} {v.bags === 1 ? "zak" : "zakken"} · {v.bags * product.cupsPerBag} cups
            </div>
            <div className="price">
              <strong>{formatEuro(v.priceCents)}</strong>
              {v.compareAtCents && v.compareAtCents > v.priceCents ? <s>{formatEuro(v.compareAtCents)}</s> : null}
            </div>
            <div className="bundle__per muted">{formatEuro(Math.round(v.priceCents / (v.bags * product.cupsPerBag)))} per kop · incl. btw</div>
            <ul>
              {perks(v).map((perk) => (
                <li key={perk}>
                  <Icon name="tick" />
                  {perk}
                </li>
              ))}
            </ul>
            <AddToCart sku={v.sku} className={`btn btn--block${isPop ? "" : " btn--ghost"}`}>
              In winkelmand
            </AddToCart>
          </article>
        );
      })}
    </div>
  );
}
