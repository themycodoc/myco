import Link from "next/link";
import type { ReactNode } from "react";
import { business } from "@/lib/shop-config";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <nav className="crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link> / {title}</nav>
          <h1>{title}</h1>
          <p className="muted">Laatst bijgewerkt: {updated}</p>
        </div>
      </section>
      <div className="container legal">{children}</div>
    </main>
  );
}

const TODO = "[nog in te vullen]";

/** Wettelijk verplichte bedrijfsgegevens; lege velden zijn zichtbaar gemarkeerd. */
export function CompanyAddress() {
  return (
    <address>
      <b>{business.legalName || `${business.name} ${TODO}`}</b>
      <br />
      {business.street || `Adres ${TODO}`}
      <br />
      {[business.zipCode, business.city].filter(Boolean).join(" ") || `Postcode en plaats ${TODO}`}
      <br />
      E-mail: <a href={`mailto:${business.email}`}>{business.email}</a>
      {business.phone ? <><br />Telefoon: {business.phone}</> : null}
      <br />
      KvK-nummer: {business.kvk || TODO}
      <br />
      Btw-nummer: {business.vatNumber || TODO}
    </address>
  );
}
