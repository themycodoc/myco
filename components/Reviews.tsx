import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Stars } from "@/components/Stars";
import { ReviewScroller } from "@/components/ReviewScroller";
import { ReviewPhoto } from "@/components/ReviewPhoto";
import { getApprovedReviews, getReviewSummary } from "@/lib/reviews";
import { product } from "@/lib/shop-config";
import { demoReviews, demoReviewsEnabled, demoSummary } from "@/lib/demo-reviews";

const DATE = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Amsterdam" });

export const REVIEW_POLICY =
  "Alleen klanten met een betaalde bestelling krijgen een uitnodiging om een review te schrijven. We plaatsen positieve én negatieve reviews en controleren ze alleen op taalgebruik en privacy.";

/** Reviewblok. `compact` (homepage) toont de samenvatting en de drie nieuwste reviews. */
export async function Reviews({ compact = false }: { compact?: boolean }) {
  let [summary, reviews] = await Promise.all([getReviewSummary(), getApprovedReviews(compact ? 3 : 60)]);

  // Voorbeeldreviews: alleen lokaal en alleen zolang er geen echte reviews zijn (zie lib/demo-reviews.ts).
  const demo = demoReviewsEnabled && summary.count === 0;
  if (demo) {
    summary = demoSummary();
    reviews = compact ? demoReviews.slice(0, 3) : demoReviews;
  }

  if (summary.count === 0) {
    return (
      <div className="reviews">
        <div className="rv-empty">
          <Stars value={0} label="Nog geen beoordelingen" />
          <h3>Nog geen reviews</h3>
          <p>We zijn net begonnen. Zodra de eerste klanten hun bestelling hebben geproefd, lees je hier hun eerlijke ervaring — met foto.</p>
        </div>
        <p className="rv-policy">{REVIEW_POLICY}</p>
      </div>
    );
  }

  return (
    <div className="reviews">
      <div className="rv-summary">
        <div className="rv-score">
          <strong>{summary.average.toFixed(1).replace(".", ",")}</strong>
          <Stars value={summary.average} label={`Gemiddeld ${summary.average.toFixed(1).replace(".", ",")} van 5 sterren`} />
          <span>
            {summary.count} {summary.count === 1 ? "review" : "reviews"}
          </span>
        </div>
        <div className="rv-bars">
          {([5, 4, 3, 2, 1] as const).map((k) => (
            <div className="rv-bar" key={k}>
              <span>{k}</span>
              <i>
                <b style={{ width: `${(summary.distribution[k] / summary.count) * 100}%` }} />
              </i>
              <span>{summary.distribution[k]}</span>
            </div>
          ))}
        </div>
      </div>

      <ReviewScroller>
        {reviews.map((r) => (
          <article className="rv-card" key={r.id}>
            {r.photoUrl ? <ReviewPhoto src={r.photoUrl} name={r.name} /> : null}
            <div className="rv-body">
              <Stars value={r.rating} />
              {r.title ? <h4>{r.title}</h4> : null}
              <p>{r.text}</p>
              <footer>
                <b>{r.name}</b>
                {demo ? null : (
                  <span className="rv-verified">
                    <Icon name="check" />
                    Geverifieerde aankoop
                  </span>
                )}
                <time dateTime={r.publishedAt.toISOString()}>{DATE.format(r.publishedAt)}</time>
              </footer>
            </div>
          </article>
        ))}
      </ReviewScroller>

      {compact && summary.count > reviews.length ? (
        <p className="center" style={{ marginTop: 32 }}>
          <Link href={`/${product.slug}#reviews`} className="link-arrow">
            Lees alle {summary.count} reviews →
          </Link>
        </p>
      ) : null}
      <p className="rv-policy">{REVIEW_POLICY}</p>
    </div>
  );
}
