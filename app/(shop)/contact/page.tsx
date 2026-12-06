import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { ContactForm } from "@/components/ContactForm";
import { CONTACT_SUBJECTS } from "@/lib/contact";
import { business } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Contact",
  description: "Vragen over je bestelling of over Mushroom Koffie? Stuur The Myco Doc een bericht; we reageren binnen 24 uur op werkdagen.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <nav className="crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link> / Contact</nav>
          <span className="eyebrow">Contact</span>
          <h1>We horen graag <em>van je</em></h1>
          <p className="lead">Vragen over je bestelling of onze koffie? Stuur ons een bericht.</p>
        </div>
      </section>
      <div className="container contact-grid">
        <div className="contact-card">
          <div><Icon name="mail" /><p style={{ margin: 0 }}><b>E-mail</b><span><a href={`mailto:${business.email}`}>{business.email}</a></span></p></div>
          {business.phone ? <div><Icon name="chat" /><p style={{ margin: 0 }}><b>Telefoon</b><span>{business.phone}</span></p></div> : null}
          <div><Icon name="clock" /><p style={{ margin: 0 }}><b>Reactietijd</b><span>Binnen 24 uur op werkdagen</span></p></div>
          <div><Icon name="box" /><p style={{ margin: 0 }}><b>Vraag over je bestelling?</b><span>Vermeld je bestelnummer (MD-…), dan helpen we je sneller.</span></p></div>
          <div><Icon name="chat" /><p style={{ margin: 0 }}><b>Snel antwoord?</b><span>Bekijk eerst onze <Link href="/veelgestelde-vragen" style={{ textDecoration: "underline" }}>veelgestelde vragen</Link>.</span></p></div>
        </div>
        <ContactForm subjects={CONTACT_SUBJECTS} />
      </div>
    </main>
  );
}
