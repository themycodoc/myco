import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { TOKEN_PATTERN } from "@/lib/orders";
import { product } from "@/lib/shop-config";

export const metadata: Metadata = { title: "Aanmelding bevestigd", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  let confirmed = false;
  if (t && TOKEN_PATTERN.test(t)) {
    const result = await prisma.newsletterSubscriber.updateMany({ where: { token: t, unsubscribedAt: null }, data: { confirmedAt: new Date() } });
    confirmed = result.count === 1;
  }
  const coupon = confirmed ? await prisma.coupon.findFirst({ where: { code: "WELKOM10", active: true } }) : null;

  return (
    <main className="container success">
      {confirmed ? (
        <>
          <h1>Je bent aangemeld</h1>
          <p className="lead" style={{ marginInline: "auto" }}>Bedankt! Je ontvangt voortaan af en toe recepten, nieuws en acties van The Myco Doc.</p>
          {coupon ? (
            <div className="order-box center">
              <p className="muted" style={{ margin: 0 }}>Jouw welkomstkorting</p>
              <p style={{ fontFamily: "var(--serif)", fontSize: "2rem", margin: "6px 0" }}>{coupon.code}</p>
              <p className="muted" style={{ margin: 0 }}>{coupon.percent}% korting — vul de code in bij het afrekenen.</p>
            </div>
          ) : null}
          <Link href={`/${product.slug}`} className="btn btn--lg">Naar de shop</Link>
        </>
      ) : (
        <>
          <h1>Deze link werkt niet meer</h1>
          <p className="lead" style={{ marginInline: "auto" }}>De bevestigingslink is ongeldig of al vervangen. Meld je opnieuw aan via het formulier onderaan de homepage.</p>
          <Link href="/" className="btn btn--lg">Naar de homepage</Link>
        </>
      )}
    </main>
  );
}
