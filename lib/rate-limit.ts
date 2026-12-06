import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "onbekend";
}

/**
 * Teller per sleutel in de database (werkt over serverless-instances heen).
 * `failOpen` bepaalt wat er gebeurt als de database niet antwoordt: de
 * checkout mag dan door, de beheer-login niet.
 */
export async function rateLimit(key: string, limit: number, windowMs: number, failOpen = true): Promise<boolean> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  try {
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimit"."resetAt" < ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
        "resetAt" = CASE WHEN "RateLimit"."resetAt" < ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
      RETURNING "count"`;
    return Number(rows[0]?.count ?? 1) <= limit;
  } catch (error) {
    console.error("[rate-limit]", error);
    return failOpen;
  }
}

export async function rateLimitIp(scope: string, limit: number, windowMs: number, failOpen = true): Promise<boolean> {
  return rateLimit(`${scope}:${await clientIp()}`, limit, windowMs, failOpen);
}
