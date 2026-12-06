import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { StatusPill, formatDateTime } from "@/components/AdminBits";
import { formatEuro } from "@/lib/money";
import { PAID_LIKE } from "@/lib/orders";

export const metadata: Metadata = { title: "Bestellingen" };

const FILTERS = [
  ["te-verzenden", "Te verzenden"],
  ["betaald", "Alle betaalde"],
  ["alle", "Alles (ook onbetaald)"],
] as const;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string }> }) {
  const { filter = "te-verzenden", q = "" } = await searchParams;
  const query = q.trim().slice(0, 80);
  const where: Prisma.OrderWhereInput = {
    ...(filter === "alle" ? {} : { status: { in: [...PAID_LIKE] } }),
    ...(filter === "te-verzenden" ? { fulfillmentStatus: "pending" } : {}),
    ...(query ? { OR: [{ orderNumber: { contains: query.toUpperCase() } }, { email: { contains: query.toLowerCase() } }, { lastName: { contains: query, mode: "insensitive" } }] } : {}),
  };
  const orders = await prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { items: true } });

  return (
    <>
      <h1>Bestellingen</h1>
      <div className="form-row" style={{ marginBottom: 18 }}>
        {FILTERS.map(([key, label]) => (
          <Link key={key} href={`/admin/bestellingen?filter=${key}`} className={`btn btn--sm${filter === key ? "" : " btn--ghost"}`}>{label}</Link>
        ))}
        <form style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
          <input type="hidden" name="filter" value="alle" />
          <input className="input" name="q" defaultValue={query} placeholder="Zoek nummer, e-mail of naam" aria-label="Zoeken" />
          <button className="btn btn--ghost btn--sm" type="submit">Zoek</button>
        </form>
      </div>
      <div className="card">
        {orders.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>Geen bestellingen gevonden.</p>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Nummer</th><th>Datum</th><th>Klant</th><th>Zakken</th><th>Totaal</th><th>Betaling</th><th>Verzending</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><Link href={`/admin/bestellingen/${o.id}`}>{o.orderNumber}</Link></td>
                    <td>{formatDateTime(o.createdAt)}</td>
                    <td>{o.firstName} {o.lastName}<br /><span className="muted">{o.zipCode} {o.city}</span></td>
                    <td>{o.items.reduce((sum, i) => sum + i.bags * i.quantity, 0)}</td>
                    <td>{formatEuro(o.totalCents)}</td>
                    <td><StatusPill kind="order" value={o.status} /></td>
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
