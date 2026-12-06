import { randomBytes } from "node:crypto";

// Zonder verwarrende tekens (0/O, 1/I/L): klanten lezen het nummer voor.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

const ORDER_DATE = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Amsterdam", year: "2-digit", month: "2-digit", day: "2-digit" });

/** MD-YYMMDD-XXXXX, datum in Nederlandse tijd, random deel uit crypto. */
export function generateOrderNumber(now: Date = new Date()): string {
  const parts = ORDER_DATE.formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "00";
  const bytes = randomBytes(5);
  let rand = "";
  for (const b of bytes) rand += ALPHABET[b % ALPHABET.length];
  return `MD-${part("year")}${part("month")}${part("day")}-${rand}`;
}

/** Niet-raadbare token (128 bit) voor bedankpagina, review- en nieuwsbrieflinks. */
export function generateToken(): string {
  return randomBytes(16).toString("hex");
}

export const TOKEN_PATTERN = /^[a-f0-9]{32}$/;

export const ORDER_STATUS_LABEL: Record<string, string> = {
  open: "Wacht op betaling",
  paid: "Betaald",
  failed: "Betaling mislukt",
  canceled: "Geannuleerd",
  expired: "Verlopen",
  partially_refunded: "Deels terugbetaald",
  refunded: "Terugbetaald",
  review: "Controleren",
};

export const FULFILLMENT_LABEL: Record<string, string> = {
  pending: "Te verzenden",
  shipped: "Verzonden",
  delivered: "Bezorgd",
  returned: "Retour",
};

export const PAID_LIKE: ReadonlySet<string> = new Set(["paid", "partially_refunded", "refunded"]);
