import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ReviewForm } from "@/components/ReviewForm";
import { REVIEW_POLICY } from "@/components/Reviews";
import { PAID_LIKE, TOKEN_PATTERN } from "@/lib/orders";
import { photoStorageAvailable } from "@/lib/review-photo";

export const metadata: Metadata = { title: "Schrijf een review", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = TOKEN_PATTERN.test(token) ? await prisma.order.findUnique({ where: { reviewToken: token }, include: { review: true } }) : null;
  const valid = order && PAID_LIKE.has(order.status);

  return (
    <main>
      <section className="page-hero center">
        <div className="container">
          <span className="eyebrow">Review</span>
          <h1>{valid && !order.review ? <>Wat vind je <em>ervan?</em></> : valid ? "Bedankt voor je review" : "Deze link werkt niet"}</h1>
          <p className="lead">
            {valid && !order.review
              ? `Je schrijft een review bij bestelling ${order.orderNumber}. Eerlijk is het meest waardevol — ook als iets beter kan.`
              : valid
                ? "Voor deze bestelling hebben we je review al ontvangen."
                : "De reviewlink is ongeldig. Gebruik de link uit de mail die je na je bestelling kreeg."}
          </p>
        </div>
      </section>
      <div className="container" style={{ paddingBottom: 110 }}>
        {valid && !order.review ? (
          <>
            <ReviewForm token={token} firstName={order.firstName} photosEnabled={photoStorageAvailable()} />
            <p className="rv-policy">{REVIEW_POLICY}</p>
          </>
        ) : (
          <p className="center"><Link href="/" className="btn btn--lg">Naar de homepage</Link></p>
        )}
      </div>
    </main>
  );
}
