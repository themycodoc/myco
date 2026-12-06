import { FULFILLMENT_LABEL, ORDER_STATUS_LABEL } from "@/lib/orders";

const TONE: Record<string, string> = {
  paid: "ok", shipped: "ok", delivered: "ok", approved: "ok",
  open: "warn", pending: "warn", review: "warn", partially_refunded: "warn",
  failed: "bad", canceled: "bad", expired: "bad", refunded: "bad", returned: "bad", rejected: "bad",
};

export function StatusPill({ kind, value }: { kind: "order" | "fulfillment"; value: string }) {
  const label = (kind === "order" ? ORDER_STATUS_LABEL : FULFILLMENT_LABEL)[value] ?? value;
  return <span className={`status-pill status-pill--${TONE[value] ?? "warn"}`}>{label}</span>;
}

export function Melding({ text }: { text?: string }) {
  return text ? <p className="notice notice--ok" role="status">{text}</p> : null;
}

const DATE_TIME = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

export function formatDateTime(date: Date | null | undefined): string {
  return date ? DATE_TIME.format(date) : "—";
}
