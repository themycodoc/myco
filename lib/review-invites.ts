import { prisma } from "@/lib/prisma";
import { generateToken, PAID_LIKE } from "@/lib/orders";
import { sendReviewInvite } from "@/lib/email";
import { shipping } from "@/lib/shop-config";

/** Stuurt één keer een review-uitnodiging voor een betaalde bestelling zonder review. */
export async function sendInvite(orderId: string): Promise<"sent" | "skipped" | "failed"> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { review: true } });
  if (!order || !PAID_LIKE.has(order.status) || order.status === "refunded" || order.review) return "skipped";
  const token = order.reviewToken ?? generateToken();
  if (!order.reviewToken) await prisma.order.update({ where: { id: order.id }, data: { reviewToken: token } });
  const sent = await sendReviewInvite(order, token);
  if (!sent) return "failed";
  await prisma.order.update({ where: { id: order.id }, data: { reviewInviteSentAt: new Date() } });
  return "sent";
}

/** Dagelijkse cron: bestellingen die lang genoeg geleden verzonden zijn. */
export async function sendDueInvites(limit = 25): Promise<{ sent: number; failed: number }> {
  const before = new Date(Date.now() - shipping.reviewInviteAfterDays * 24 * 60 * 60 * 1000);
  const due = await prisma.order.findMany({
    where: { status: { in: ["paid", "partially_refunded"] }, fulfillmentStatus: { in: ["shipped", "delivered"] }, shippedAt: { lte: before }, reviewInviteSentAt: null, review: null },
    orderBy: { shippedAt: "asc" },
    take: limit,
    select: { id: true },
  });
  let sent = 0;
  let failed = 0;
  for (const { id } of due) {
    const result = await sendInvite(id);
    if (result === "sent") sent += 1;
    if (result === "failed") failed += 1;
  }
  return { sent, failed };
}
