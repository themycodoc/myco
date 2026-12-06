import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/session";
import { siteUrl } from "@/lib/shop-config";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const rows = await prisma.newsletterSubscriber.findMany({ where: { confirmedAt: { not: null }, unsubscribedAt: null }, orderBy: { confirmedAt: "asc" } });
  const csv = ["email;bevestigd_op;afmeldlink", ...rows.map((r) => `${r.email};${r.confirmedAt?.toISOString() ?? ""};${siteUrl}/nieuwsbrief/afmelden?t=${r.token}`)].join("\r\n");
  return new NextResponse(`﻿${csv}`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="nieuwsbrief.csv"', "Cache-Control": "no-store" },
  });
}
