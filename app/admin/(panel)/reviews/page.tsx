import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Stars } from "@/components/Stars";
import { formatDateTime } from "@/components/AdminBits";
import { moderateReview } from "../actions";

export const metadata: Metadata = { title: "Reviews" };

const SECTIONS = [
  ["pending", "Te beoordelen"],
  ["approved", "Gepubliceerd"],
  ["rejected", "Afgewezen"],
] as const;

export default async function ReviewsPage() {
  const reviews = await prisma.review.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { order: { select: { id: true, orderNumber: true } } } });

  return (
    <>
      <h1>Reviews</h1>
      <p style={{ marginBottom: 16 }}>
        <Link href="/admin/reviews/voorbeeld">Bekijk hoe het reviewblok eruitziet met reviews →</Link>
      </p>
      <p className="notice">
        <b>Zo werkt het</b>
        Reviews komen alleen van klanten met een betaalde bestelling. Keur ook kritische reviews goed: afwijzen mag alleen bij scheldwoorden, persoonsgegevens of reclame. Alleen positieve reviews tonen is misleidend en niet toegestaan.
      </p>
      {SECTIONS.map(([status, title]) => {
        const list = reviews.filter((r) => r.status === status);
        return (
          <div className="card" key={status}>
            <h2>{title} ({list.length})</h2>
            {list.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>Geen reviews.</p>
            ) : (
              list.map((r) => (
                <div className="admin-review" key={r.id}>
                  {r.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <a href={r.photoUrl} target="_blank" rel="noopener noreferrer"><img src={r.photoUrl} alt={`Foto van ${r.name}`} loading="lazy" /></a>
                  ) : (
                    <div className="ph">Geen foto</div>
                  )}
                  <div>
                    <Stars value={r.rating} /> <b>{r.name}</b>
                    {r.title ? <div style={{ fontFamily: "var(--serif)", fontSize: "1.1rem", margin: "6px 0 2px" }}>{r.title}</div> : null}
                    <p style={{ whiteSpace: "pre-line", margin: "6px 0" }}>{r.text}</p>
                    <span className="muted" style={{ fontSize: ".82rem" }}>
                      {formatDateTime(r.createdAt)} · bestelling <Link href={`/admin/bestellingen/${r.order.id}`} style={{ textDecoration: "underline" }}>{r.order.orderNumber}</Link>
                    </span>
                  </div>
                  <form action={moderateReview} style={{ display: "grid", gap: 8 }}>
                    <input type="hidden" name="id" value={r.id} />
                    {status !== "approved" ? <button className="btn btn--sm" name="decision" value="approve">Publiceren</button> : null}
                    {status !== "rejected" ? <button className="btn btn--ghost btn--sm" name="decision" value="reject">{status === "approved" ? "Offline halen" : "Afwijzen"}</button> : null}
                    <button className="btn btn--ghost btn--sm" name="decision" value="delete">Verwijderen</button>
                  </form>
                </div>
              ))
            )}
          </div>
        );
      })}
    </>
  );
}
