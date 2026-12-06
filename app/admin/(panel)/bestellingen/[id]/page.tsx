import { siteUrl } from "@/lib/shop-config";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Melding, StatusPill, formatDateTime } from "@/components/AdminBits";
import { formatEuro } from "@/lib/money";
import { PAID_LIKE } from "@/lib/orders";
import { shipping } from "@/lib/shop-config";
import { inviteReview, markShipped, resendConfirmation, saveNote, setFulfillment } from "../../actions";

export const metadata: Metadata = { title: "Bestelling" };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ melding?: string }> }) {
  const [{ id }, { melding }] = await Promise.all([params, searchParams]);
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true, review: true } });
  if (!order) notFound();
  const paid = PAID_LIKE.has(order.status);
  const bags = order.items.reduce((sum, i) => sum + i.bags * i.quantity, 0);

  return (
    <>
      <p><Link href="/admin/bestellingen" className="muted">← Alle bestellingen</Link></p>
      <h1>{order.orderNumber} <StatusPill kind="order" value={order.status} /> <StatusPill kind="fulfillment" value={order.fulfillmentStatus} /></h1>
      <Melding text={melding} />
      {order.status === "review" ? <p className="notice notice--warn"><b>Controleren</b>De betaling in Mollie komt niet overeen met deze bestelling (bedrag of betaal-id). Controleer dit in Mollie voordat je verzendt.</p> : null}

      <div className="grid-2">
        <div>
          <div className="card">
            <h2>Inhoud — {bags} {bags === 1 ? "zak" : "zakken"}</h2>
            <table className="tbl">
              <tbody>
                {order.items.map((i) => (
                  <tr key={i.id}><td>{i.quantity} × {i.name}</td><td style={{ textAlign: "right" }}>{formatEuro(i.unitCents * i.quantity)}</td></tr>
                ))}
                {order.discountCents > 0 ? <tr><td>Korting {order.discountCode}</td><td style={{ textAlign: "right" }}>−{formatEuro(order.discountCents)}</td></tr> : null}
                <tr><td>Verzending</td><td style={{ textAlign: "right" }}>{order.shippingCents ? formatEuro(order.shippingCents) : "Gratis"}</td></tr>
                <tr><td><b>Totaal</b> <span className="muted">(waarvan {formatEuro(order.vatCents)} btw)</span></td><td style={{ textAlign: "right" }}><b>{formatEuro(order.totalCents)}</b></td></tr>
              </tbody>
            </table>
          </div>

          <div className="card">
            <h2>Verzenden</h2>
            {!paid ? (
              <p className="muted" style={{ margin: 0 }}>Deze bestelling is niet betaald en hoeft niet verzonden te worden.</p>
            ) : (
              <>
                <form action={markShipped} className="form-row">
                  <input type="hidden" name="id" value={order.id} />
                  <label className="lbl">Track &amp; trace-code ({shipping.carrier})<input className="input" name="trackingCode" defaultValue={order.trackingCode ?? ""} placeholder="3SABCD1234567" /></label>
                  <label className="check" style={{ margin: 0 }}><input type="checkbox" name="notify" defaultChecked={order.fulfillmentStatus === "pending"} /><span>Mail de klant</span></label>
                  <button className="btn btn--sm" type="submit">{order.fulfillmentStatus === "pending" ? "Markeer als verzonden" : "Bijwerken"}</button>
                </form>
                {order.trackingUrl ? <p style={{ margin: "14px 0 0", fontSize: ".9rem" }}><a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>Volg het pakket ↗</a></p> : null}
                <form action={setFulfillment} className="form-row" style={{ marginTop: 16 }}>
                  <input type="hidden" name="id" value={order.id} />
                  <label className="lbl">Status aanpassen
                    <select className="input" name="status" defaultValue={order.fulfillmentStatus}>
                      <option value="pending">Te verzenden</option>
                      <option value="shipped">Verzonden</option>
                      <option value="delivered">Bezorgd</option>
                      <option value="returned">Retour</option>
                    </select>
                  </label>
                  <button className="btn btn--ghost btn--sm" type="submit">Opslaan</button>
                </form>
              </>
            )}
          </div>

          <div className="card">
            <h2>Notitie (alleen intern)</h2>
            <form action={saveNote} style={{ display: "grid", gap: 10 }}>
              <input type="hidden" name="id" value={order.id} />
              <textarea className="input" name="note" rows={3} defaultValue={order.adminNote ?? ""} maxLength={2000} aria-label="Notitie" />
              <div><button className="btn btn--ghost btn--sm" type="submit">Notitie opslaan</button></div>
            </form>
          </div>
        </div>

        <div>
          <div className="card">
            <h2>Klant</h2>
            <dl className="dl">
              <dt>Naam</dt><dd>{order.firstName} {order.lastName}</dd>
              <dt>Adres</dt><dd>{order.street} {order.houseNumber}<br />{order.zipCode} {order.city}<br />{shipping.countries[order.country as keyof typeof shipping.countries] ?? order.country}</dd>
              <dt>E-mail</dt><dd><a href={`mailto:${order.email}`} style={{ textDecoration: "underline" }}>{order.email}</a></dd>
              <dt>Telefoon</dt><dd>{order.phone || "—"}</dd>
            </dl>
          </div>
          <div className="card">
            <h2>Betaling &amp; mails</h2>
            <dl className="dl">
              <dt>Besteld</dt><dd>{formatDateTime(order.createdAt)}</dd>
              <dt>Betaald</dt><dd>{formatDateTime(order.paidAt)}{order.paymentMethod ? ` · ${order.paymentMethod}` : ""}</dd>
              <dt>Mollie-id</dt><dd>{order.molliePaymentId ?? "—"}</dd>
              <dt>Bevestiging</dt><dd>{order.confirmationSentAt ? formatDateTime(order.confirmationSentAt) : paid ? "Nog niet verstuurd" : "—"}</dd>
              <dt>Verzonden</dt><dd>{formatDateTime(order.shippedAt)}</dd>
              <dt>Review</dt><dd>{order.review ? `Ontvangen (${order.review.rating}/5)` : order.reviewInviteSentAt ? `Uitgenodigd op ${formatDateTime(order.reviewInviteSentAt)}` : "Nog niet uitgenodigd"}</dd>
            </dl>
            {paid ? (
              <div className="form-row" style={{ marginTop: 16 }}>
                <form action={resendConfirmation}><input type="hidden" name="id" value={order.id} /><button className="btn btn--ghost btn--sm" type="submit">Bevestiging opnieuw sturen</button></form>
                {!order.review ? <form action={inviteReview}><input type="hidden" name="id" value={order.id} /><button className="btn btn--ghost btn--sm" type="submit">Review-uitnodiging sturen</button></form> : null}
              </div>
            ) : null}
            {order.reviewToken && !order.review ? (
              <p className="muted" style={{ margin: "14px 0 0", fontSize: ".82rem", wordBreak: "break-all" }}>
                Persoonlijke reviewlink (zelf doorsturen kan ook): <a href={`/review/${order.reviewToken}`} style={{ textDecoration: "underline" }}>{`${siteUrl}/review/${order.reviewToken}`}</a>
              </p>
            ) : null}
            <p className="muted" style={{ margin: "14px 0 0", fontSize: ".82rem" }}>Terugbetalen doe je in het Mollie-dashboard; de status hier volgt vanzelf. Voorraad boek je daarna zelf terug.</p>
          </div>
        </div>
      </div>
    </>
  );
}
