import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { faqGroups } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Veelgestelde vragen",
  description: "Antwoorden op veelgestelde vragen over Mushroom Koffie 7-in-1: smaak, cafeïne, bereiding, verzending, retourneren en betalen.",
  alternates: { canonical: "/veelgestelde-vragen" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqGroups.flatMap((g) => g.items).map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
};

export default function FaqPage() {
  return (
    <main>
      <section className="page-hero center">
        <div className="container">
          <span className="eyebrow">Hulp &amp; vragen</span>
          <h1>Veelgestelde <em>vragen</em></h1>
          <p className="lead">
            Staat je vraag er niet tussen? <Link href="/contact" style={{ textDecoration: "underline" }}>Neem contact op</Link> — we helpen je graag.
          </p>
          <div className="faq-cats">
            {faqGroups.map((g) => (
              <a key={g.id} href={`#${g.id}`}>{g.title}</a>
            ))}
          </div>
        </div>
      </section>
      <section className="container" style={{ maxWidth: 900, paddingBottom: 110 }}>
        {faqGroups.map((g) => (
          <div className="faq-group" id={g.id} key={g.id}>
            <h2>{g.title}</h2>
            <Faq items={g.items} />
          </div>
        ))}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
