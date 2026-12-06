import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatusPill, formatDateTime } from "@/components/AdminBits";
import { mailConfigured } from "@/lib/email";
import { mollieConfigured, mollieIsLive } from "@/lib/mollie";
import { formatEuro } from "@/lib/money";
import { PAID_LIKE } from "@/lib/orders";
import { missingBusinessInfo, siteUrl } from "@/lib/shop-config";

export default async function AdminHome() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const paid = { in: [...PAID_LIKE] };
  const [revenue, toShip, pendingReviews, inventory, openMessages, recent] = await Promise.all([
    prisma.order.aggregate({ where: { status: paid, paidAt: { gte: since } }, _sum: { totalCents: true }, _count: true }),
    prisma.order.count({ where: { status: paid, fulfillmentStatus: "pending" } }),
    prisma.review.count({ where: { status: "pending" } }),
    prisma.inventory.findUnique({ where: { id: "main" } }),
    prisma.contactMessage.count({ where: { handled: false } }),
    prisma.order.findMany({ where: { status: paid }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const stock = inventory?.bags ?? 0;
  const missing = missingBusinessInfo();

  const checklist: Array<{ ok: boolean; text: string }> = [
    { ok: mollieConfigured() && mollieIsLive(), text: mollieConfigured() ? (mollieIsLive() ? "Mollie staat op live-betalingen" : "Mollie staat in testmodus — zet de live-sleutel in MOLLIE_API_KEY") : "Mollie-sleutel ontbreekt (MOLLIE_API_KEY): klanten kunnen niet betalen" },
    { ok: mailConfigured(), text: mailConfigured() ? "E-mail (SMTP) is ingesteld" : "E-mail (SMTP) ontbreekt: geen orderbevestigingen, verzendmails of review-uitnodigingen" },
    { ok: siteUrl.startsWith("https://"), text: siteUrl.startsWith("https://") ? `Site-URL: ${siteUrl}` : "NEXT_PUBLIC_BASE_URL is geen https-adres: Mollie kan de webhook niet bereiken" },
    { ok: Boolean(process.env.CRON_SECRET), text: process.env.CRON_SECRET ? "Cronjobs zijn beveiligd (CRON_SECRET)" : "CRON_SECRET ontbreekt: gemiste betalingen en review-uitnodigingen worden niet verwerkt" },
    { ok: Boolean(process.env.BLOB_READ_WRITE_TOKEN), text: process.env.BLOB_READ_WRITE_TOKEN ? "Opslag voor reviewfoto's is ingesteld" : "BLOB_READ_WRITE_TOKEN ontbreekt: klanten kunnen geen foto bij hun review plaatsen" },
    { ok: missing.length === 0, text: missing.length === 0 ? "Bedrijfsgegevens zijn compleet" : `Bedrijfsgegevens ontbreken in lib/shop-config.ts: ${missing.join(", ")}` },
    { ok: stock > 0, text: stock > 0 ? `Voorraad: ${stock} zakken` : "Voorraad staat op 0: de winkel toont 'uitverkocht'" },
  ];
  const todo = checklist.filter((c) => !c.ok).length;

  return (
    <>
      <h1>Overzicht</h1>
      <div className="stats">
        <div className="stat"><span>Omzet laatste 30 dagen</span><strong>{formatEuro(revenue._sum.totalCents ?? 0)}</strong></div>
        <div className="stat"><span>Bestellingen (30 dagen)</span><strong>{revenue._count}</strong></div>
        <div className="stat"><span>Te verzenden</span><strong>{toShip}</strong></div>
        <div className="stat"><span>Reviews te beoordelen</span><strong>{pendingReviews}</strong></div>
        <div className="stat"><span>Voorraad (zakken)</span><strong>{stock}</strong></div>
        <div className="stat"><span>Open berichten</span><strong>{openMessages}</strong></div>
      </div>

      <div className="card">
        <h2>Livegang-checklist {todo === 0 ? "— alles klaar" : `— nog ${todo} te doen`}</h2>
        <ul className="checklist-admin">
          {checklist.map((c) => (
            <li key={c.text}><span className={c.ok ? "ok" : "todo"}>{c.ok ? "✓" : "✗"}</span>{c.text}</li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h2>Laatste betaalde bestellingen</h2>
        {recent.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>Nog geen bestellingen.</p>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Nummer</th><th>Datum</th><th>Klant</th><th>Totaal</th><th>Verzending</th></tr></thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td><Link href={`/admin/bestellingen/${o.id}`}>{o.orderNumber}</Link></td>
                    <td>{formatDateTime(o.createdAt)}</td>
                    <td>{o.firstName} {o.lastName}</td>
                    <td>{formatEuro(o.totalCents)}</td>
                    <td><StatusPill kind="fulfillment" value={o.fulfillmentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
