/** Alle bedragen in de winkel zijn hele centen (integers). */

const EURO = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

/** 2995 → "€29,95" */
export function formatEuro(cents: number): string {
  return EURO.format(cents / 100).replace(/€\s+/, "€");
}

/** Mollie wil een string met exact twee decimalen: 2995 → "29.95". */
export function centsToMollieValue(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/** "29.95" → 2995 (zonder float-afronding). */
export function mollieValueToCents(value: string | undefined | null): number {
  if (!value) return 0;
  const m = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!m) return NaN;
  const cents = Number(m[2]) * 100 + Number((m[3] ?? "0").padEnd(2, "0"));
  return m[1] ? -cents : cents;
}

/** Btw-deel van een bedrag inclusief btw. */
export function vatFromGrossCents(grossCents: number, ratePercent: number): number {
  return Math.round((grossCents * ratePercent) / (100 + ratePercent));
}
