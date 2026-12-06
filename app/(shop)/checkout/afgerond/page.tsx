import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Icon } from "@/components/Icons";
import { AutoRefresh, ClearCart } from "@/components/CheckoutStatus";
import { syncOrderByPaymentId } from "@/lib/order-sync";
import { PAID_LIKE, TOKEN_PATTERN } from "@/lib/orders";
import { formatEuro } from "@/lib/money";
import { business, product, shipping } from "@/lib/shop-config";

export const metadata: Metadata = { title: "Je bestelling", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const find = () => (t && TOKEN_PATTERN.test(t) ? prisma.order.findUnique({ where: { publicToken: t }, include: { items: true } }) : null);
  let order = await find();

  // De webhook kan later zijn dan de klant: haal de status dan zelf even op.
  if (order?.status === "open" && order.molliePaymentId) {
    try {
      await syncOrderByPaymentId(order.molliePaymentId, { revalidate: false });
      order = await find();
    } catch (error) {
      console.error("[afgerond] sync", error);
    }
  }

  if (!order) {
    return (
      <main className="container success">
        <h1>Bestelling niet gevonden</h1>
        <p className="lead" style={{ marginInline: "auto" }}>Deze link klopt niet (meer). Heb je betaald? Dan staat je bevestiging in je mail.</p>
        <Link href="/contact" className="btn btn--lg">Neem contact op</Link>
      </main>
    );
  }

  if (PAID_LIKE.has(order.status)) {
    return (
      <main className="container success">
        <ClearCart />
        <div className="success__icon"><Icon name="tick" /></div>
        <h1>Bedankt, {order.firstName}!</h1>
        <p className="lead" style={{ marginInline: "auto" }}>Je betaling is gelukt. We sturen een bevestiging naar <b>{order.email}</b> en gaan je pakket klaarmaken.</p>
        <div className="order-box">
          <div className="drawer__row"><span className="muted">Bestelnummer</span><b>{order.orderNumber}</b></div>
          {order.items.map((item) => (
            <div className="drawer__row" key={item.id}><span>{item.quantity} × {item.name}</span><span>{formatEuro(item.unitCents * item.quantity)}</span></div>
          ))}
          {order.discountCents > 0 ? <div className="drawer__row"><span>Korting{order.discountCode ? ` (${order.discountCode})` : ""}</span><span>−{formatEuro(order.discountCents)}</span></div> : null}
          <div className="drawer__row"><span>Verzending</span><span>{order.shippingCents ? formatEuro(order.shippingCents) : "Gratis"}</span></div>
          <div className="drawer__row drawer__row--total" style={{ marginBottom: 0 }}><span>Totaal</span><span>{formatEuro(order.totalCents)}</span></div>
          <p className="muted" style={{ margin: "14px 0 0", fontSize: ".9rem" }}>
            Bezorgadres: {order.street} {order.houseNumber}, {order.zipCode} {order.city}. {shipping.deliveryPromise}.
          </p>
        </div>
        <Link href="/" className="btn btn--lg">Terug naar de homepage</Link>
      </main>
    );
  }

  if (order.status === "open" || order.status === "review") {
    return (
      <main className="container success">
        {order.status === "open" ? <AutoRefresh /> : null}
        <div className="spinner" />
        <h1>We wachten op je betaling</h1>
        <p className="lead" style={{ marginInline: "auto" }}>
          Zodra de betaling binnen is, krijg je een bevestiging per mail (bestelnummer {order.orderNumber}). Deze pagina ververst vanzelf.
        </p>
        {order.status === "open" && order.mollieCheckoutUrl ? <a href={order.mollieCheckoutUrl} className="btn btn--lg">Betaling afronden</a> : null}
        <p className="muted" style={{ marginTop: 22 }}>Duurt het lang? Mail ons op <a href={`mailto:${business.email}`}>{business.email}</a>.</p>
      </main>
    );
  }

  return (
    <main className="container success">
      <h1>De betaling is niet gelukt</h1>
      <p className="lead" style={{ marginInline: "auto" }}>Er is niets afgeschreven. Je winkelmand staat nog klaar, dus je kunt het direct opnieuw proberen.</p>
      <Link href="/checkout" className="btn btn--lg">Opnieuw afrekenen <Icon name="arrow" /></Link>
      <p className="muted" style={{ marginTop: 22 }}>Of ga terug naar <Link href={`/${product.slug}`}>het product</Link>.</p>
    </main>
  );
}
