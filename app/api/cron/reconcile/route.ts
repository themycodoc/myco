import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isCronAuthorized } from "@/lib/cron-auth";
import { isMollieNotFound, mollieConfigured } from "@/lib/mollie";
import { sendPendingConfirmation, syncOrderByPaymentId } from "@/lib/order-sync";
import { PAID_LIKE } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/**
 * Vangnet (dagelijks; Vercel Hobby staat maximaal één run per dag toe): haalt gemiste webhooks in, stuurt bevestigingen
 * die eerder niet verstuurd konden worden en ruimt verlopen gegevens op.
 */
export async function GET(request: Request) {
  if (!isCronAuthorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  const now = Date.now();
  const result = { synced: 0, syncErrors: 0, expired: 0, confirmations: 0 };

  if (mollieConfigured()) {
    const open = await prisma.order.findMany({
      where: { status: "open", molliePaymentId: { not: null }, createdAt: { lte: new Date(now - 5 * MINUTE), gte: new Date(now - 3 * DAY) } },
      select: { molliePaymentId: true },
      take: 40,
    });
    for (const { molliePaymentId } of open) {
      try {
        await syncOrderByPaymentId(molliePaymentId!);
        result.synced += 1;
      } catch (error) {
        if (!isMollieNotFound(error)) {
          result.syncErrors += 1;
          console.error("[cron] sync", error);
        }
      }
    }
  }

  // Nooit betaald en ouder dan 3 dagen: verlopen.
  result.expired = (await prisma.order.updateMany({ where: { status: "open", createdAt: { lt: new Date(now - 3 * DAY) } }, data: { status: "expired" } })).count;

  const unconfirmed = await prisma.order.findMany({
    where: { status: { in: [...PAID_LIKE] }, confirmationSentAt: null, paidAt: { lte: new Date(now - 2 * MINUTE), gte: new Date(now - 7 * DAY) } },
    select: { id: true },
    take: 20,
  });
  for (const { id } of unconfirmed) if (await sendPendingConfirmation(id)) result.confirmations += 1;

  await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: new Date(now - DAY) } } });
  // Nooit bevestigde nieuwsbriefaanmeldingen na 14 dagen weg (dataminimalisatie).
  await prisma.newsletterSubscriber.deleteMany({ where: { confirmedAt: null, createdAt: { lt: new Date(now - 14 * DAY) } } });

  return NextResponse.json({ ok: true, ...result });
}
