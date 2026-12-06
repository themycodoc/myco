import type { Metadata } from "next";
import Link from "next/link";
import studio from "@/public/images/shot-studio.jpg";
import kitchen from "@/public/images/shot-kitchen.jpg";
import flatlay from "@/public/images/shot-flatlay.jpg";
import back from "@/public/images/pouch-back.jpg";
import { Icon } from "@/components/Icons";
import { Gallery, type GalleryImage } from "@/components/Gallery";
import { BuyBox } from "@/components/BuyBox";
import { Faq } from "@/components/Faq";
import { Reviews } from "@/components/Reviews";
import { getCatalog } from "@/lib/catalog";
import { getReviewSummary } from "@/lib/reviews";
import { productFaq } from "@/lib/faq";
import { centsToMollieValue, formatEuro } from "@/lib/money";
import { business, legalDisclaimer, mushrooms, product, shipping, siteUrl } from "@/lib/shop-config";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Mushroom Koffie 7-in-1 kopen",
  description: "Instant Arabica koffie met 7 functionele paddenstoelen. 150 g, goed voor 30 cups. Gratis verzending vanaf €40 en voor 22:00 besteld, morgen in huis.",
  alternates: { canonical: `/${product.slug}` },
};

const IMAGES: GalleryImage[] = [
  { src: studio, label: "Het product", alt: "The Myco Doc Mushroom Koffie 7-in-1, zak van 150 gram" },
  { src: kitchen, label: "Jouw ochtend", alt: "Mushroom Koffie op het aanrecht met een verse kop koffie" },
  { src: flatlay, label: "7 paddenstoelen", alt: "De zak Mushroom Koffie tussen de zeven paddenstoelen" },
  { src: back, label: "Achterkant", alt: "Achterkant van de verpakking met ingrediënten en gebruiksaanwijzing", contain: true },
];

export default async function ProductPage() {
  const [{ variants, stockBags }, summary] = await Promise.all([getCatalog(), getReviewSummary()]);
  const prices = variants.map((v) => v.priceCents);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.tagline,
    image: [`${siteUrl}/images/shot-studio.jpg`],
    brand: { "@type": "Brand", name: business.name },
    category: "Voedingssupplement",
    ...(summary.count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: summary.average.toFixed(1), reviewCount: summary.count } } : {}),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: centsToMollieValue(Math.min(...prices)),
      highPrice: centsToMollieValue(Math.max(...prices)),
      offerCount: variants.length,
      availability: stockBags > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${siteUrl}/${product.slug}`,
    },
  };

  return (
    <>
      <main className="container">
        <nav className="crumbs" style={{ marginTop: 28 }} aria-label="Kruimelpad">
          <Link href="/">Home</Link> / {product.name}
        </nav>

        <div className="pdp">
          <Gallery images={IMAGES} />

          <div className="pdp__info">
            <span className="eyebrow">The Myco Doc</span>
            <h1>
              Mushroom Koffie <em>7-in-1</em>
            </h1>
            <p className="pdp__sub">{product.tagline}</p>

            <BuyBox variants={variants} />

            <div className="assure">
              <div><Icon name="truck" />Gratis verzending vanaf {formatEuro(shipping.freeFromCents)}</div>
              <div><Icon name="shield" />Veilig betalen met iDEAL</div>
              <div><Icon name="box" />{shipping.returnDays} dagen bedenktijd</div>
            </div>

            <div className="acc">
              <details open>
                <summary>Over dit product</summary>
                <div className="acc__body">
                  Deze blend combineert hoogwaardige instant Arabica koffie met 7 zorgvuldig geselecteerde functionele paddenstoelen: {mushrooms.map((m) => m.name).join(", ")}. Een ideale toevoeging aan je dagelijkse routine — meer dan alleen koffie.
                </div>
              </details>
              <details>
                <summary>Ingrediënten</summary>
                <div className="acc__body">
                  <table className="ingr">
                    <tbody>
                      <tr><td>Instant Arabica koffiepoeder</td><td>94 g</td></tr>
                      {mushrooms.map((m) => (
                        <tr key={m.name}><td>{m.name} ({m.latin})</td><td>8 g</td></tr>
                      ))}
                      <tr><td>Totaal</td><td>150 g</td></tr>
                    </tbody>
                  </table>
                </div>
              </details>
              <details>
                <summary>Gebruiksaanwijzing</summary>
                <div className="acc__body">
                  <ol>
                    <li>Voeg 1 schep (ca. 5 g) Mushroom Koffie toe aan een kop.</li>
                    <li>Giet 80–100 ml heet of koud water toe.</li>
                    <li>Roer goed tot het poeder is opgelost. Geniet ervan!</li>
                  </ol>
                  Kan ook worden genuttigd met melk of creamer voor een latte. <b>Aanbevolen dagelijkse dosering:</b> 1 tot 2 theelepels (5–10 g) per dag.
                </div>
              </details>
              <details>
                <summary>Bewaaradvies &amp; waarschuwingen</summary>
                <div className="acc__body">Goed afsluiten en bewaren op een koele, droge plaats. {legalDisclaimer}</div>
              </details>
              <details>
                <summary>Verzending &amp; retour</summary>
                <div className="acc__body">
                  {shipping.deliveryPromise} in Nederland. {shipping.deliveryBE}. Gratis verzending vanaf {formatEuro(shipping.freeFromCents)}, daaronder {formatEuro(shipping.costCents)}. Ongeopende zakken kun je binnen {shipping.returnDays} dagen retourneren. <Link href="/verzending-en-retour">Meer over verzending en retour</Link>.
                </div>
              </details>
            </div>
          </div>
        </div>
      </main>

      <section className="section dark">
        <div className="container">
          <div className="center">
            <span className="eyebrow">Bereiding</span>
            <h2>Klaar in <em>30 seconden</em></h2>
          </div>
          <div className="steps">
            <div className="step" style={{ borderColor: "var(--sand)" }}><div className="step__n">01</div><h3>Eén schep</h3><p className="muted">Ca. 5 g Mushroom Koffie in je favoriete mok.</p></div>
            <div className="step" style={{ borderColor: "var(--sand)" }}><div className="step__n">02</div><h3>80–100 ml water</h3><p className="muted">Heet voor een klassieke kop, koud voor iced coffee.</p></div>
            <div className="step" style={{ borderColor: "var(--sand)" }}><div className="step__n">03</div><h3>Roeren</h3><p className="muted">Lost volledig op. Optioneel: melk of creamer voor een latte.</p></div>
          </div>
        </div>
      </section>

      <section className="section" id="reviews" style={{ background: "var(--cream-2)" }}>
        <div className="container">
          <div className="center">
            <span className="eyebrow">Reviews</span>
            <h2>Wat klanten <em>ervan vinden</em></h2>
          </div>
          <Reviews />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center">
            <span className="eyebrow">Vragen over het product</span>
            <h2>Veelgesteld</h2>
          </div>
          <Faq items={productFaq} />
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
