import { shipping } from "@/lib/shop-config";
import { formatEuro } from "@/lib/money";

export type FaqItem = { q: string; a: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };

export const faqGroups: FaqGroup[] = [
  {
    id: "product",
    title: "Over het product",
    items: [
      { q: "Wat is Mushroom Koffie 7-in-1?", a: "Een voedingssupplement op basis van instant Arabica koffie (94 g) en zeven functionele paddenstoelen (elk 8 g): Lion's Mane, Chaga, Reishi, Turkey Tail, Cordyceps, Shiitake en Maitake. Samen 150 g, goed voor 30 cups." },
      { q: "Smaakt het naar paddenstoelen?", a: "Nee. Het smaakt in de eerste plaats naar koffie: vol en rond, met een subtiele aardse ondertoon." },
      { q: "Bevat het cafeïne?", a: "Ja, de basis is echte instant Arabica koffie. Omdat een deel van de blend uit paddenstoelen bestaat, bevat een schep minder koffiepoeder dan een even zware schep gewone instant koffie." },
      { q: "Bevat het suiker of zoetstoffen?", a: "Nee, er zijn geen suikers of zoetstoffen toegevoegd." },
      { q: "Voor wie is het niet geschikt?", a: "Vanwege de cafeïne niet aanbevolen voor kinderen en voor zwangere vrouwen of vrouwen die borstvoeding geven. Gebruik je medicatie of heb je een medische aandoening? Overleg dan eerst met je arts." },
      { q: "Hoe lang is een zak houdbaar?", a: "De houdbaarheidsdatum staat op de achterkant van de zak. Na openen goed afsluiten en koel en droog bewaren." },
    ],
  },
  {
    id: "gebruik",
    title: "Gebruik & bereiding",
    items: [
      { q: "Hoe bereid ik Mushroom Koffie?", a: "Voeg 1 schep (ca. 5 g) toe aan een kop, giet 80–100 ml heet of koud water toe en roer goed tot het poeder is opgelost." },
      { q: "Hoeveel mag ik per dag gebruiken?", a: "De aanbevolen dagelijkse dosering is 1 tot 2 theelepels (5–10 g) per dag. Overschrijd deze dosering niet." },
      { q: "Hoeveel kopjes haal ik uit een zak?", a: "Een zak van 150 g is goed voor 30 cups van 5 g." },
      { q: "Kan ik er een latte of iced coffee van maken?", a: "Zeker. Los een schep op in een beetje heet water en vul aan met warme (plantaardige) melk of creamer. Voor iced: gebruik koud water en ijsblokjes." },
      { q: "Hoe bewaar ik de zak?", a: "Goed afsluiten en bewaren op een koele, droge plaats, buiten bereik van jonge kinderen." },
    ],
  },
  {
    id: "verzending",
    title: "Verzending & retour",
    items: [
      { q: "Wat zijn de verzendkosten?", a: `Gratis verzending vanaf ${formatEuro(shipping.freeFromCents)}. Daaronder betaal je ${formatEuro(shipping.costCents)} voor thuisbezorging met ${shipping.carrier}.` },
      { q: "Hoe snel wordt mijn bestelling geleverd?", a: `${shipping.deliveryPromise} in Nederland. ${shipping.deliveryBE}. Zodra je pakket onderweg is, krijg je een mail met de track & trace.` },
      { q: "Naar welke landen verzenden jullie?", a: "We verzenden naar Nederland en België." },
      { q: "Kan ik mijn bestelling retourneren?", a: `Ja, je hebt ${shipping.returnDays} dagen bedenktijd na ontvangst. Omdat het een voedingsmiddel is, kunnen we alleen ongeopende, verzegelde zakken terugnemen. Neem contact met ons op, dan regelen we het.` },
    ],
  },
  {
    id: "betalen",
    title: "Betalen & reviews",
    items: [
      { q: "Welke betaalmethoden accepteren jullie?", a: "Je betaalt veilig via Mollie, onder andere met iDEAL, Bancontact en creditcard. De beschikbare methoden zie je bij het afrekenen." },
      { q: "Hoe gebruik ik een kortingscode?", a: "Vul je code in bij het afrekenen in het veld 'Kortingscode' en klik op 'Toepassen'." },
      { q: "Zijn de reviews op de site echt?", a: "Ja. Alleen klanten met een betaalde bestelling krijgen een uitnodiging om een review te schrijven. We plaatsen positieve én negatieve reviews en controleren ze alleen op taalgebruik en privacy." },
    ],
  },
];

export const homeFaq: FaqItem[] = [faqGroups[0]!.items[1]!, faqGroups[0]!.items[2]!, faqGroups[1]!.items[2]!, faqGroups[1]!.items[3]!];
export const productFaq: FaqItem[] = [faqGroups[0]!.items[1]!, faqGroups[0]!.items[5]!, faqGroups[2]!.items[3]!];
