import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, CompanyAddress } from "@/components/LegalPage";
import { business, shipping } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Algemene voorwaarden",
  description: "De algemene voorwaarden van The Myco Doc voor bestellingen via de webshop.",
  alternates: { canonical: "/algemene-voorwaarden" },
};

export default function Page() {
  return (
    <LegalPage title="Algemene voorwaarden" updated="december 2026">
      <h2>1. Wie wij zijn</h2>
      <CompanyAddress />

      <h2>2. Toepasselijkheid</h2>
      <p>Deze voorwaarden gelden voor elke bestelling die je als consument plaatst via de webshop van {business.name}.</p>

      <h2>3. Aanbod en prijzen</h2>
      <ul>
        <li>Alle prijzen zijn in euro&apos;s en inclusief btw. Verzendkosten zie je vóór het afrekenen.</li>
        <li>Kennelijke vergissingen in het aanbod (bijvoorbeeld een duidelijke prijsfout) binden ons niet.</li>
        <li>Kortingscodes zijn eenmalig per bestelling te gebruiken en niet inwisselbaar voor geld.</li>
      </ul>

      <h2>4. De overeenkomst</h2>
      <p>De overeenkomst komt tot stand zodra je de bestelling hebt geplaatst en betaald. Je ontvangt daarvan een bevestiging per e-mail.</p>

      <h2>5. Betaling</h2>
      <p>Betalen gaat vooraf via onze betaalprovider Mollie, met de betaalmethoden die bij het afrekenen worden getoond.</p>

      <h2>6. Levering</h2>
      <p>We leveren in Nederland en België. {shipping.deliveryPromise} (Nederland). Lukt leveren binnen 30 dagen niet, dan laten we het je weten en mag je de bestelling kosteloos annuleren. Het risico van beschadiging of vermissing ligt bij ons tot het pakket bij jou is afgeleverd.</p>

      <h2>7. Herroepingsrecht</h2>
      <p>Je hebt {shipping.returnDays} dagen bedenktijd. Voor verzegelde voedingsmiddelen vervalt dit recht zodra de verzegeling is verbroken. De volledige regeling staat op <Link href="/verzending-en-retour">Verzending &amp; retour</Link>.</p>

      <h2>8. Het product</h2>
      <p>Mushroom Koffie 7-in-1 is een voedingssupplement. Houd je aan de aanbevolen dagelijkse dosering en de waarschuwingen op de verpakking. Het product is geen geneesmiddel en vervangt geen gevarieerde voeding. Twijfel je of het voor jou geschikt is, overleg dan met je arts.</p>

      <h2>9. Garantie en klachten</h2>
      <p>Je hebt recht op een product dat voldoet aan de overeenkomst (wettelijke garantie). Heb je een klacht, meld die dan zo snel mogelijk via <a href={`mailto:${business.email}`}>{business.email}</a>. Je krijgt binnen 14 dagen een inhoudelijke reactie.</p>

      <h2>10. Reviews</h2>
      <p>Alleen klanten met een betaalde bestelling kunnen een review plaatsen. We plaatsen positieve en negatieve reviews en controleren ze alleen op taalgebruik en privacy. Je kunt je review altijd laten verwijderen.</p>

      <h2>11. Toepasselijk recht</h2>
      <p>Op de overeenkomst is Nederlands recht van toepassing. Woon je in België, dan behoud je de bescherming van de dwingende regels van je woonland. Geschillen kun je ook voorleggen via het <a href="https://ec.europa.eu/consumers/odr" rel="noopener noreferrer" target="_blank">Europese ODR-platform</a>.</p>
    </LegalPage>
  );
}
