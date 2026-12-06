import { prisma } from "@/lib/prisma";

export type PublicReview = { id: string; name: string; rating: number; title: string | null; text: string; photoUrl: string | null; publishedAt: Date };

export type ReviewSummary = { count: number; average: number; distribution: Record<1 | 2 | 3 | 4 | 5, number> };

/** Goedgekeurde reviews, nieuwste eerst. Bij een databasefout: geen reviews (de pagina blijft werken). */
export async function getApprovedReviews(limit?: number): Promise<PublicReview[]> {
  try {
    const rows = await prisma.review.findMany({
      where: { status: "approved" },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: { id: true, name: true, rating: true, title: true, text: true, photoUrl: true, publishedAt: true, createdAt: true },
    });
    return rows.map((r) => ({ ...r, publishedAt: r.publishedAt ?? r.createdAt }));
  } catch (error) {
    console.error("[reviews] ophalen mislukt", error);
    return [];
  }
}

export async function getReviewSummary(): Promise<ReviewSummary> {
  const distribution: ReviewSummary["distribution"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  try {
    const groups = await prisma.review.groupBy({ by: ["rating"], where: { status: "approved" }, _count: { _all: true } });
    let count = 0;
    let sum = 0;
    for (const g of groups) {
      if (g.rating < 1 || g.rating > 5) continue;
      distribution[g.rating as 1 | 2 | 3 | 4 | 5] = g._count._all;
      count += g._count._all;
      sum += g.rating * g._count._all;
    }
    return { count, average: count ? sum / count : 0, distribution };
  } catch (error) {
    console.error("[reviews] samenvatting mislukt", error);
    return { count: 0, average: 0, distribution };
  }
}
