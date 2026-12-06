import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, CompanyAddress } from "@/components/LegalPage";
import { formatEuro } from "@/lib/money";
import { business, shipping } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Verzending & retour",
  description: "Verzendkosten, levertijd en retourneren bij The Myco Doc: gratis verzending vanaf €40 en 14 dagen bedenktijd.",
  alternates: { canonical: "/verzending-en-retour" },
};

export default function Page() {
  return (
    <LegalPage title="Verzending & retour" updated="december 2026">
      <h2>Verzending</h2>
      <ul>
        <li>We verzenden met {shipping.carrier} naar {Object.values(shipping.countries).join(" en ")}.</li>
        <li>Verzendkosten: {formatEuro(shipping.costCents)} per bestelling. Vanaf {formatEuro(shipping.freeFromCents)} verzenden we gratis.</li>
        <li>{shipping.deliveryPromise} in Nederland. {shipping.deliveryBE}.</li>
        <li>Zodra je pakket onderweg is, ontvang je een mail met de track &amp; trace.</li>
      </ul>
      <p>Is je pakket beschadigd of niet aangekomen? <Link href="/contact">Laat het ons weten</Link>, dan lossen we het op.</p>

      <h2>Bedenktijd en retourneren</h2>
      <p>Je hebt {shipping.returnDays} dagen bedenktijd vanaf de dag dat je je bestelling ontvangt. Binnen die termijn kun je de koop zonder opgave van reden herroepen.</p>
      <p><b>Let op:</b> Mushroom Koffie is een voedingsmiddel in een verzegelde verpakking. Om redenen van gezondheid en hygiëne vervalt het herroepingsrecht zodra je de verzegeling van een zak hebt verbroken. Ongeopende zakken kun je gewoon terugsturen.</p>
      <h2>Zo werkt het</h2>
      <ul>
        <li>Meld je retour binnen {shipping.returnDays} dagen via <a href={`mailto:${business.email}`}>{business.email}</a> of het <Link href="/contact">contactformulier</Link>, met je bestelnummer.</li>
        <li>Stuur de ongeopende zakken binnen 14 dagen na je melding terug naar het adres hieronder. De kosten van het terugsturen zijn voor jou.</li>
        <li>Binnen 14 dagen na je melding betalen we het aankoopbedrag terug, inclusief de standaard verzendkosten van de heenzending, via de betaalmethode waarmee je hebt betaald. We mogen wachten met terugbetalen tot we de zakken terug hebben of je hebt aangetoond dat je ze hebt verstuurd.</li>
      </ul>
      <CompanyAddress />
      <h2>Klacht of iets niet in orde?</h2>
      <p>Klopt er iets niet aan je product? Je hebt altijd recht op een goed product (wettelijke garantie). Neem contact op en we zoeken samen een oplossing: een nieuwe zak of je geld terug. Kom je er met ons niet uit, dan kun je je klacht ook voorleggen via het <a href="https://ec.europa.eu/consumers/odr" rel="noopener noreferrer" target="_blank">Europese ODR-platform</a>.</p>
    </LegalPage>
  );
}
