import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import forest from "@/public/images/shot-forest.jpg";
import { Icon, type IconName } from "@/components/Icons";
import { product } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Ons verhaal",
  description: "Het verhaal achter The Myco Doc: het koffieritueel dat je kent, samengebracht met zeven paddenstoelen uit eeuwenoude tradities.",
  alternates: { canonical: "/over-ons" },
};

const VALUES: Array<[IconName, string, string]> = [
  ["drop", "Volledige transparantie", "Op elke zak staat precies hoeveel gram van elk ingrediënt erin zit. Geen geheime \"proprietary blends\"."],
  ["leaf", "Puur en eenvoudig", "Alleen koffie en paddenstoelen. Geen toegevoegde suikers, geen kunstmatige smaakstoffen."],
  ["cup", "Smaak voorop", "Het moet in de eerste plaats een heerlijke kop koffie zijn. Vol, rond en met een zachte, aardse diepgang."],
  ["check", "Eerlijk geprijsd", "Vanaf minder dan een euro per kop. Zonder kleine lettertjes."],
];

export default function AboutPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <nav className="crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link> / Ons verhaal</nav>
          <span className="eyebrow reveal">Ons verhaal</span>
          <h1 className="reveal" data-delay="1">Geboren uit liefde voor <em>koffie</em> én de natuur</h1>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container split">
          <div className="split__media split__media--photo split__media--wide reveal">
            <Image src={forest} alt="The Myco Doc Mushroom Koffie op een houten tafel in het bos" sizes="(max-width: 880px) 100vw, 600px" placeholder="blur" />
          </div>
          <div className="prose">
            <p className="lead reveal">Koffie is voor veel mensen het eerste moment van de dag. Een ritueel. Wij vroegen ons af: kan dat moment nóg meer betekenen?</p>
            <p className="reveal" data-delay="1">Paddenstoelen spelen al eeuwenlang een rol in keukens en tradities over de hele wereld — van de berkenbossen van Scandinavië tot de bergen van Tibet. Toch kennen de meeste mensen ze alleen van hun bord. Wij wilden die rijke traditie samenbrengen met het drankje waar we elke ochtend naar uitkijken.</p>
            <p className="reveal" data-delay="2">Het resultaat is <b>Mushroom Koffie 7-in-1</b>: hoogwaardige instant Arabica, aangevuld met zeven zorgvuldig geselecteerde functionele paddenstoelen. Geen ingewikkelde rituelen, geen apparaten. Gewoon één schep, water, en klaar.</p>
            <Link href={`/${product.slug}`} className="btn reveal" data-delay="3">Proef het zelf <Icon name="arrow" /></Link>
          </div>
        </div>
      </section>

      <section className="section dark">
        <div className="container">
          <p className="quote reveal" style={{ color: "var(--cream)" }}>“We maken geen koffievervanger. We maken koffie met <span style={{ color: "var(--sand)" }}>meer karakter</span>.”</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center">
            <span className="eyebrow reveal">Waar we voor staan</span>
            <h2 className="reveal" data-delay="1">Onze <em>principes</em></h2>
          </div>
          <div className="values">
            {VALUES.map(([icon, title, text], i) => (
              <article className="pillar reveal" data-delay={i % 2 || undefined} key={title}>
                <div className="pillar__icon"><Icon name={icon} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-band reveal">
            <div>
              <h2>Klaar voor je <em>eerste</em> kop?</h2>
              <p>Probeer Mushroom Koffie 7-in-1 en ontdek het zelf.</p>
            </div>
            <div>
              <Link href={`/${product.slug}`} className="btn btn--light btn--lg">Naar de shop <Icon name="arrow" /></Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
