import Image from "next/image";
import Link from "next/link";
import studio from "@/public/images/shot-studio.jpg";
import kitchen from "@/public/images/shot-kitchen.jpg";
import back from "@/public/images/pouch-back.jpg";
import { Icon, type IconName } from "@/components/Icons";
import { BundleCards } from "@/components/BundleCards";
import { Faq } from "@/components/Faq";
import { NewsletterForm } from "@/components/NewsletterForm";
import { Reviews } from "@/components/Reviews";
import { getCatalog } from "@/lib/catalog";
import { homeFaq } from "@/lib/faq";
import { formatEuro } from "@/lib/money";
import { mushrooms, product, shipping } from "@/lib/shop-config";

export const revalidate = 300;

const MARQUEE = [...mushrooms.map((m) => m.name), "Arabica"];

export default async function HomePage() {
  const { variants } = await getCatalog();
  const shop = `/${product.slug}`;

  return (
    <main>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <span className="eyebrow reveal">Mushroom Koffie · 7 in 1</span>
            <h1 className="reveal" data-delay="1">
              Meer dan alleen <em>koffie.</em>
            </h1>
            <p className="lead reveal" data-delay="2">
              Hoogwaardige instant Arabica, verrijkt met zeven zorgvuldig geselecteerde functionele paddenstoelen. Eén schep, heet of koud water — en je dagelijkse ritueel krijgt een upgrade.
            </p>
            <div className="hero__ctas reveal" data-delay="3">
              <Link href={shop} className="btn btn--lg">
                Shop nu <Icon name="arrow" />
              </Link>
              <Link href="/#paddenstoelen" className="btn btn--ghost btn--lg">
                Wat zit erin?
              </Link>
            </div>
            <div className="hero__trust reveal" data-delay="3">
              <span><Icon name="truck" />Gratis verzending vanaf {formatEuro(shipping.freeFromCents)}</span>
              <span><Icon name="shield" />Veilig betalen met iDEAL</span>
              <span><Icon name="box" />{shipping.returnDays} dagen bedenktijd</span>
            </div>
            <div className="hero__meta reveal" data-delay="3">
              <div><strong>7</strong>functionele paddenstoelen</div>
              <div><strong>{product.cupsPerBag}</strong>cups per zak</div>
              <div><strong>30 sec</strong>en je kop staat klaar</div>
            </div>
          </div>

          <div className="hero__visual reveal" data-delay="1">
            <div className="hero__blob" />
            <div className="hero__photo">
              <Image src={studio} alt="The Myco Doc Mushroom Koffie 7-in-1, zak van 150 gram naast een kop koffie" priority sizes="(max-width: 880px) 80vw, 460px" placeholder="blur" />
            </div>
            <div className="hero__badge" aria-hidden="true">
              <svg viewBox="0 0 132 132">
                <defs>
                  <path id="circ" d="M66,66 m-50,0 a50,50 0 1,1 100,0 a50,50 0 1,1 -100,0" />
                </defs>
                <text fill="#d6bb8b" fontSize="10" fontWeight="600" letterSpacing="3">
                  <textPath href="#circ">ARABICA · 7 PADDENSTOELEN · ARABICA · 7 ·</textPath>
                </text>
              </svg>
              <div>
                <span>7</span>
                <small>in 1</small>
              </div>
            </div>
            <div className="hero__chip">
              <div className="dot"><Icon name="leaf" /></div>
              <div><b>Natuurlijk genot</b>Zonder toegevoegde suikers</div>
            </div>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[...MARQUEE, ...MARQUEE].map((name, i) => (
            <span key={i}>{name}</span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="center">
            <span className="eyebrow reveal">Waarom The Myco Doc</span>
            <h2 className="reveal" data-delay="1">Jouw koffie, <em>bewust</em> opnieuw uitgevonden</h2>
            <p className="lead reveal" data-delay="2">We combineerden het ritueel dat je al kent met eeuwenoude paddenstoelentradities. Het resultaat: een volle, ronde kop koffie met een aardse diepgang.</p>
          </div>
          <div className="pillars">
            {(
              [
                ["leaf", "Natuurlijk genot", "Pure ingrediënten, niets meer. Geen toegevoegde suikers, geen kunstmatige smaakstoffen — alleen koffie en paddenstoelen."],
                ["cup", "Unieke blend", "Hoogwaardige instant Arabica in balans met zeven functionele paddenstoelen. Rond, vol en verrassend zacht."],
                ["drop", "Zorgvuldig samengesteld", "Elke paddenstoel is bewust gekozen en in de juiste verhouding toegevoegd: 8 gram van elk, in iedere zak van 150 gram."],
              ] as Array<[IconName, string, string]>
            ).map(([icon, title, text], i) => (
              <article className="pillar reveal" data-delay={i || undefined} key={title}>
                <div className="pillar__icon"><Icon name={icon} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container split">
          <div className="split__media split__media--photo reveal">
            <Image src={kitchen} alt="Mushroom Koffie op het aanrecht met een verse kop koffie" sizes="(max-width: 880px) 100vw, 560px" placeholder="blur" />
            <div className="split__tag"><b>150 g</b>Netto · goed voor {product.cupsPerBag} cups</div>
          </div>
          <div>
            <span className="eyebrow reveal">Het ritueel</span>
            <h2 className="reveal" data-delay="1">Een kop koffie met <em>karakter</em></h2>
            <p className="lead reveal" data-delay="2">Mushroom Koffie is geen vervanger van je koffie — het ís koffie. Alleen dan met een twist: de aardse tonen van zeven paddenstoelen die je ochtend een voller begin geven.</p>
            <ul className="checklist reveal" data-delay="3">
              <li><Icon name="check" /><span><b>Instant &amp; snel</b> — oplosbaar in heet én koud water</span></li>
              <li><Icon name="check" /><span><b>Veelzijdig</b> — zwart, als latte, iced of in je smoothie</span></li>
              <li><Icon name="check" /><span><b>Hersluitbare zak</b> — blijft vers tot de laatste schep</span></li>
              <li><Icon name="check" /><span><b>Zonder toegevoegde suikers</b> — puur wat het moet zijn</span></li>
            </ul>
            <Link href={shop} className="btn reveal" data-delay="3">Bekijk het product <Icon name="arrow" /></Link>
          </div>
        </div>
      </section>

      <section className="section dark" id="paddenstoelen">
        <div className="container">
          <div className="center">
            <span className="eyebrow reveal">Wat zit erin</span>
            <h2 className="reveal" data-delay="1">Zeven paddenstoelen. <em>Eén kop.</em></h2>
            <p className="lead reveal" data-delay="2">Elk met een eigen verhaal, een eigen herkomst en een eigen plek in de traditionele keuken. Samen met 94 gram Arabica vormen ze de basis van onze blend.</p>
          </div>
          <div className="shrooms">
            {mushrooms.map((m, i) => (
              <article className="shroom reveal" data-delay={i % 4 || undefined} key={m.name}>
                <span className="shroom__no">{String(i + 1).padStart(2, "0")}</span>
                <Icon name={m.icon} />
                <h3>{m.name}</h3>
                <div className="latin">{m.latin}</div>
                <p>{m.text}</p>
              </article>
            ))}
            <article className="shroom shroom--feature reveal" data-delay="3">
              <div>
                <span className="shroom__no" style={{ color: "var(--bark)" }}>+ ARABICA</span>
                <h3 style={{ marginTop: 22 }}>7 in 1</h3>
                <p>94 g instant Arabica + 7 × 8 g paddenstoelen = 150 g pure blend.</p>
              </div>
              <Link href={shop} className="link-arrow">Shop de blend →</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section" id="bereiden">
        <div className="container">
          <div className="split" style={{ alignItems: "end" }}>
            <div>
              <span className="eyebrow reveal">Bereiding</span>
              <h2 className="reveal" data-delay="1" style={{ margin: 0 }}>Klaar in <em>drie</em> stappen</h2>
            </div>
            <p className="lead reveal" data-delay="2" style={{ margin: 0 }}>Geen apparaat, geen filter, geen gedoe. Mushroom Koffie lost direct op — perfect voor thuis, op kantoor of onderweg.</p>
          </div>
          <div className="steps">
            <div className="step reveal"><div className="step__n">01</div><h3>Eén schep</h3><p>Voeg 1 schep (ca. 5 g) Mushroom Koffie toe aan een kop.</p></div>
            <div className="step reveal" data-delay="1"><div className="step__n">02</div><h3>Water erbij</h3><p>Giet 80–100 ml heet of koud water toe. IJsblokjes erbij voor een iced variant.</p></div>
            <div className="step reveal" data-delay="2"><div className="step__n">03</div><h3>Roeren &amp; genieten</h3><p>Roer goed tot het poeder volledig is opgelost. Geniet ervan!</p></div>
          </div>
          <div className="tip reveal">
            <Icon name="bulb" />
            <p><b>Tip:</b> maak er een romige latte van met (plantaardige) melk of creamer. Aanbevolen dagelijkse dosering: 1 tot 2 theelepels (5–10 g).</p>
          </div>
        </div>
      </section>

      <section className="section" id="shop" style={{ background: "var(--cream-2)" }}>
        <div className="container">
          <div className="center">
            <span className="eyebrow reveal">Shop</span>
            <h2 className="reveal" data-delay="1">Kies jouw <em>voorraad</em></h2>
            <p className="lead reveal" data-delay="2">Hoe meer zakken, hoe lager de prijs per kop. Vanaf {formatEuro(shipping.freeFromCents)} verzenden we gratis.</p>
          </div>
          <BundleCards variants={variants} />
        </div>
      </section>

      <section className="section--tight border-y">
        <div className="container usps">
          <div className="usp reveal"><Icon name="truck" /><div><b>Snel in huis</b><span>Voor {shipping.orderCutoff} besteld, morgen bezorgd</span></div></div>
          <div className="usp reveal" data-delay="1"><Icon name="shield" /><div><b>Veilig betalen</b><span>iDEAL, Bancontact, creditcard</span></div></div>
          <div className="usp reveal" data-delay="2"><Icon name="box" /><div><b>{shipping.returnDays} dagen bedenktijd</b><span>Ongeopend retour</span></div></div>
          <div className="usp reveal" data-delay="3"><Icon name="leaf" /><div><b>Puur &amp; natuurlijk</b><span>Zonder toegevoegde suikers</span></div></div>
        </div>
      </section>

      <section className="section">
        <div className="container split split--rev">
          <div>
            <span className="eyebrow reveal">Volledige transparantie</span>
            <h2 className="reveal" data-delay="1">Wat je ziet, is <em>wat je krijgt</em></h2>
            <p className="lead reveal" data-delay="2">Geen geheime recepturen of vage &quot;proprietary blends&quot;. Op de achterkant van elke zak staat precies wat erin zit — tot op de gram.</p>
            <table className="ingr reveal" data-delay="3" style={{ maxWidth: 460, marginBottom: 32 }}>
              <tbody>
                <tr><td>Instant Arabica koffiepoeder</td><td>94 g</td></tr>
                <tr><td>Lion&apos;s Mane · Chaga · Reishi · Turkey Tail</td><td>4 × 8 g</td></tr>
                <tr><td>Cordyceps · Shiitake · Maitake</td><td>3 × 8 g</td></tr>
                <tr><td>Totaal per zak</td><td>150 g</td></tr>
              </tbody>
            </table>
            <Link href={shop} className="btn reveal" data-delay="3">Bestel nu <Icon name="arrow" /></Link>
          </div>
          <div className="split__media split__media--white reveal">
            <Image src={back} alt="Achterkant van de verpakking met ingrediënten en gebruiksaanwijzing" sizes="(max-width: 880px) 100vw, 560px" />
          </div>
        </div>
      </section>

      <section className="section--tight">
        <div className="container">
          <p className="quote reveal">“Koffie was altijd al een ritueel. Wij hebben het alleen wat <span style={{ color: "var(--bark)" }}>dieper</span> gemaakt.”</p>
          <p className="center muted reveal" style={{ marginTop: 20 }}>— The Myco Doc</p>
        </div>
      </section>

      <section className="section" id="reviews" style={{ background: "var(--cream-2)" }}>
        <div className="container">
          <div className="center">
            <span className="eyebrow reveal">Reviews</span>
            <h2 className="reveal">Wat klanten <em>ervan vinden</em></h2>
          </div>
          <Reviews compact />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center">
            <span className="eyebrow reveal">Vragen</span>
            <h2 className="reveal" data-delay="1">Goed om te <em>weten</em></h2>
          </div>
          <Faq items={homeFaq} />
          <p className="center" style={{ marginTop: 36 }}>
            <Link href="/veelgestelde-vragen" className="link-arrow">Alle veelgestelde vragen →</Link>
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-band reveal">
            <div>
              <h2>10% korting op je <em>eerste</em> bestelling</h2>
              <p>Schrijf je in voor de Myco-nieuwsbrief en ontvang recepten, nieuwe producten en exclusieve acties.</p>
            </div>
            <div>
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
