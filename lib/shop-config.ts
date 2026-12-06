/**
 * Eén bron van waarheid voor bedrijfsgegevens, verzending en vaste teksten.
 * Vul de lege velden in vóór livegang: het beheer toont een checklist met
 * wat nog ontbreekt (zie missingBusinessInfo).
 */

export const business = {
  name: "The Myco Doc",
  /** Statutaire naam zoals bij de KvK ingeschreven. */
  legalName: "",
  email: "hallo@themycodoc.nl",
  phone: "",
  street: "",
  zipCode: "",
  city: "",
  country: "Nederland",
  kvk: "93769865",
  vatNumber: "NL005041113B60",
  socials: { instagram: "", tiktok: "", facebook: "" },
} as const;

export const siteUrl = (process.env.NEXT_PUBLIC_BASE_URL || "https://www.themycodoc.nl").replace(/\/$/, "");

export const shipping = {
  freeFromCents: 4000,
  costCents: 495,
  countries: { NL: "Nederland", BE: "België" } as const,
  carrier: "PostNL",
  /** Btw-tarief voor voedingsmiddelen (laag tarief). Laat je boekhouder dit bevestigen. */
  vatRatePercent: 9,
  orderCutoff: "22:00",
  deliveryPromise: "Voor 22:00 besteld (werkdagen), morgen in huis",
  deliveryBE: "België: 1–2 werkdagen",
  returnDays: 14,
  /** Zoveel dagen na verzending vragen we om een review. */
  reviewInviteAfterDays: 10,
} as const;

export type CountryCode = keyof typeof shipping.countries;

export const product = {
  slug: "mushroom-koffie",
  name: "Mushroom Koffie 7-in-1",
  tagline: "Instant Arabica koffie met 7 functionele paddenstoelen. Vol, rond en klaar in 30 seconden.",
  cupsPerBag: 30,
  gramsPerBag: 150,
  maxPerLine: 10,
} as const;

export const mushrooms = [
  { icon: "lion", name: "Lion's Mane", latin: "Hericium erinaceus", text: "Herkenbaar aan zijn witte, ijspegelachtige stekels — als de manen van een leeuw. Een geliefde delicatesse in de Aziatische keuken." },
  { icon: "chaga", name: "Chaga", latin: "Inonotus obliquus", text: "Groeit op berken in de koude bossen van het noorden. Al eeuwen onderdeel van Scandinavische en Siberische theetradities." },
  { icon: "reishi", name: "Reishi", latin: "Ganoderma lucidum", text: "De glanzende, roodbruine paddenstoel die in de Chinese en Japanse traditie al eeuwenlang een bijzondere plek heeft." },
  { icon: "turkey", name: "Turkey Tail", latin: "Trametes versicolor", text: "Dankt zijn naam aan de kleurrijke, waaiervormige ringen die doen denken aan de staart van een kalkoen." },
  { icon: "cordy", name: "Cordyceps", latin: "Cordyceps militaris", text: "Opvallend oranje en van oudsher gewaardeerd in de hooglanden van Tibet en China." },
  { icon: "shii", name: "Shiitake", latin: "Lentinula edodes", text: "Een van de bekendste eetbare paddenstoelen ter wereld, beroemd om zijn rijke umami-smaak." },
  { icon: "maitake", name: "Maitake", latin: "Grifola frondosa", text: "De \"dansende paddenstoel\": groeit in prachtige, trosvormige rozetten aan de voet van eiken." },
] as const;

export const legalDisclaimer =
  "Voedingssupplement. De aanbevolen dagelijkse dosering (1–2 theelepels, 5–10 g) niet overschrijden. Een voedingssupplement is geen vervanging voor een gevarieerde, evenwichtige voeding en een gezonde levensstijl. Bevat cafeïne: niet aanbevolen voor kinderen en zwangere vrouwen of vrouwen die borstvoeding geven. Buiten bereik van jonge kinderen bewaren.";

/** Bedrijfsgegevens die wettelijk op de site moeten staan maar nog leeg zijn. */
export function missingBusinessInfo(): string[] {
  const labels: Array<[keyof typeof business, string]> = [
    ["legalName", "Bedrijfsnaam (KvK)"],
    ["street", "Adres"],
    ["zipCode", "Postcode"],
    ["city", "Plaats"],
    ["kvk", "KvK-nummer"],
    ["vatNumber", "Btw-nummer"],
  ];
  return labels.filter(([key]) => !String(business[key]).trim()).map(([, label]) => label);
}
