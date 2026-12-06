import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/components/AdminBits";
import { toggleMessage } from "../actions";

export const metadata: Metadata = { title: "Berichten" };

export default async function MessagesPage() {
  const [messages, subscribers] = await Promise.all([
    prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 }),
    prisma.newsletterSubscriber.count({ where: { confirmedAt: { not: null }, unsubscribedAt: null } }),
  ]);

  return (
    <>
      <h1>Berichten</h1>
      <div className="card">
        <h2>Nieuwsbrief</h2>
        <p style={{ margin: "0 0 12px" }}>{subscribers} bevestigde {subscribers === 1 ? "inschrijving" : "inschrijvingen"}.</p>
        <a className="btn btn--ghost btn--sm" href="/admin/nieuwsbrief-export">Download als CSV</a>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: ".85rem" }}>De CSV bevat per adres een afmeldlink. Neem die op in elke nieuwsbrief die je verstuurt.</p>
      </div>
      <div className="card">
        <h2>Contactformulier ({messages.filter((m) => !m.handled).length} open)</h2>
        {messages.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>Nog geen berichten.</p>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Datum</th><th>Van</th><th>Bericht</th><th /></tr></thead>
              <tbody>
                {messages.map((m) => (
                  <tr key={m.id} style={m.handled ? { opacity: 0.55 } : undefined}>
                    <td style={{ whiteSpace: "nowrap" }}>{formatDateTime(m.createdAt)}</td>
                    <td>{m.name}<br /><a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>{m.email}</a></td>
                    <td><b>{m.subject}</b><br /><span style={{ whiteSpace: "pre-line" }}>{m.message}</span></td>
                    <td><form action={toggleMessage}><input type="hidden" name="id" value={m.id} /><button className="btn btn--ghost btn--sm" type="submit">{m.handled ? "Heropenen" : "Afgehandeld"}</button></form></td>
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
