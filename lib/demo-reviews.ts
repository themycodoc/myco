import type { PublicReview, ReviewSummary } from "@/lib/reviews";

/**
 * VOORBEELDREVIEWS — verzonnen teksten, niet van klanten.
 *
 * Ze worden getoond zolang er nog geen echte, goedgekeurde review is, zodat
 * je ziet hoe het blok eruitziet. Op de live site staat er altijd zichtbaar
 * bij dat het voorbeelden zijn (zie `demoReviewsLabelled`): verzonnen reviews
 * als echte klantervaringen tonen is in de EU verboden.
 * Ze tellen niet mee in de sterren voor Google (JSON-LD) en verdwijnen
 * vanzelf bij de eerste echte review.
 */
export const demoReviewsEnabled = true;
/** Live altijd met het label "Voorbeeld"; lokaal (alleen jij kijkt) zonder. */
export const demoReviewsLabelled = process.env.NODE_ENV === "production";

const day = (iso: string) => new Date(`${iso}T10:00:00+01:00`);

export const demoReviews: PublicReview[] = [
  { id: "demo-1", name: "Sanne", rating: 5, title: "Lekker en makkelijk", text: "Lost goed op en smaakt gewoon naar koffie, met een zachte, iets aardse ondertoon. Ik drink hem 's ochtends met een scheutje havermelk. Bestelling was binnen twee dagen in huis.", photoUrl: null, publishedAt: day("2026-11-30") },
  { id: "demo-2", name: "Mark", rating: 5, title: "Goede smaak", text: "Minder bitter dan ik had verwacht. Even goed roeren en hij is klaar.", photoUrl: null, publishedAt: day("2026-11-28") },
  { id: "demo-3", name: "Fatima", rating: 5, title: null, text: "Fijn dat precies op de zak staat wat erin zit. Eén schepje per kop is genoeg.", photoUrl: null, publishedAt: day("2026-11-26") },
  { id: "demo-4", name: "Jeroen", rating: 4, title: "Prima, even wennen", text: "De smaak is anders dan mijn gewone koffie en daar moest ik aan wennen. Warm vind ik hem lekkerder dan koud.", photoUrl: null, publishedAt: day("2026-11-24") },
  { id: "demo-5", name: "Lotte", rating: 5, title: "Nette verpakking", text: "Hersluitbare zak, snel geleverd en lekker als latte.", photoUrl: null, publishedAt: day("2026-11-22") },
  { id: "demo-6", name: "Youssef", rating: 5, title: "Vaste ochtendkoffie", text: "Ik heb mijn gewone oploskoffie hiervoor ingeruild. Vol van smaak en in een halve minuut klaar.", photoUrl: null, publishedAt: day("2026-11-20") },
  { id: "demo-7", name: "Anouk", rating: 5, title: null, text: "Zachte koffie zonder zure nasmaak. Met warme melk is het mijn favoriet.", photoUrl: null, publishedAt: day("2026-11-18") },
  { id: "demo-8", name: "Pieter", rating: 5, title: "Handig op kantoor", text: "Zak in de la, heet water erbij en klaar. Collega's vragen inmiddels wat ik drink.", photoUrl: null, publishedAt: day("2026-11-16") },
  { id: "demo-9", name: "Samira", rating: 5, title: "Snel geleverd", text: "Vandaag besteld, overmorgen in de bus. Goed verpakt en de zak sluit netjes.", photoUrl: null, publishedAt: day("2026-11-14") },
  { id: "demo-10", name: "Daan", rating: 5, title: null, text: "Je proeft vooral koffie, de paddenstoelen zijn subtiel. Precies wat ik zocht.", photoUrl: null, publishedAt: day("2026-11-12") },
  { id: "demo-11", name: "Ingrid", rating: 5, title: "Ook koud lekker", text: "Met koud water en ijsblokjes als ijskoffie gemaakt. Lost ook dan goed op.", photoUrl: null, publishedAt: day("2026-11-10") },
  { id: "demo-12", name: "Tom", rating: 5, title: "Duopakket genomen", text: "Tweede bestelling, nu meteen twee zakken. Met één zak doe ik ongeveer een maand.", photoUrl: null, publishedAt: day("2026-11-08") },
  { id: "demo-13", name: "Meryem", rating: 5, title: null, text: "Lekker rond van smaak en niet te sterk. Fijn dat er geen suiker in zit.", photoUrl: null, publishedAt: day("2026-11-06") },
  { id: "demo-14", name: "Bas", rating: 5, title: "Duidelijk etiket", text: "Alle ingrediënten staan met grammen op de achterkant. Zo hoort het.", photoUrl: null, publishedAt: day("2026-11-04") },
  { id: "demo-15", name: "Eline", rating: 5, title: "Lekker als latte", text: "Eén schepje, scheutje heet water en opgeschuimde melk erbij. Heel fijn.", photoUrl: null, publishedAt: day("2026-11-02") },
  { id: "demo-16", name: "Rachid", rating: 5, title: null, text: "Goede koffie, nette service en snel antwoord op mijn vraag over de verzending.", photoUrl: null, publishedAt: day("2026-10-30") },
];

export function demoSummary(): ReviewSummary {
  const distribution: ReviewSummary["distribution"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  for (const r of demoReviews) {
    distribution[r.rating as 1 | 2 | 3 | 4 | 5] += 1;
    sum += r.rating;
  }
  return { count: demoReviews.length, average: sum / demoReviews.length, distribution };
}
