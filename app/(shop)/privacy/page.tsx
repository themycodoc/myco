import type { Metadata } from "next";
import { LegalPage, CompanyAddress } from "@/components/LegalPage";
import { business } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Privacy & cookies",
  description: "Welke persoonsgegevens The Myco Doc verwerkt, waarom, hoe lang, en welke rechten je hebt.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <LegalPage title="Privacy & cookies" updated="december 2026">
      <p>{business.name} gaat zorgvuldig om met je gegevens. Hieronder lees je welke gegevens we verwerken en waarom.</p>
      <h2>Verantwoordelijke</h2>
      <CompanyAddress />

      <h2>Welke gegevens en waarom</h2>
      <ul>
        <li><b>Bestelling:</b> naam, adres, e-mailadres, telefoonnummer en wat je bestelt. Nodig om je bestelling te leveren en je erover te informeren (uitvoering van de overeenkomst).</li>
        <li><b>Betaling:</b> de betaling loopt via Mollie. Wij zien alleen de betaalstatus en -methode, geen kaart- of bankgegevens.</li>
        <li><b>Administratie:</b> factuur- en bestelgegevens bewaren we 7 jaar (wettelijke bewaarplicht).</li>
        <li><b>Review:</b> na je bestelling sturen we één keer een uitnodiging om een review te schrijven. Schrijf je er een, dan tonen we je voornaam, tekst en eventuele foto, met jouw toestemming. Je kunt die altijd laten verwijderen.</li>
        <li><b>Nieuwsbrief:</b> alleen als je je hebt aangemeld en dat per mail hebt bevestigd. Afmelden kan via de link in elke nieuwsbrief.</li>
        <li><b>Contact:</b> je naam, e-mailadres en bericht, om je vraag te beantwoorden. We bewaren berichten maximaal 2 jaar.</li>
      </ul>

      <h2>Met wie delen we gegevens</h2>
      <p>Alleen met partijen die we nodig hebben om de winkel te laten werken: onze betaalprovider (Mollie), de vervoerder (PostNL), onze hosting- en databaseleverancier en onze e-mailprovider. Met deze partijen zijn verwerkersafspraken gemaakt. We verkopen je gegevens nooit.</p>

      <h2>Cookies en statistieken</h2>
      <p>Deze site plaatst geen tracking- of advertentiecookies. We gebruiken alleen wat technisch nodig is: je winkelmand wordt in je eigen browser onthouden. Bezoekstatistieken meten we anoniem, zonder cookies en zonder je te volgen over andere sites. Daarom zie je hier geen cookiebanner.</p>

      <h2>Jouw rechten</h2>
      <p>Je mag je gegevens inzien, laten corrigeren of laten verwijderen, bezwaar maken tegen het gebruik en je toestemming intrekken. Stuur een mail naar <a href={`mailto:${business.email}`}>{business.email}</a>; je krijgt binnen een maand antwoord. Ben je het niet eens met hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.</p>
    </LegalPage>
  );
}
