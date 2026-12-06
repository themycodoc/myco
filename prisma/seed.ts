import { PrismaClient } from "@prisma/client";
import { DEFAULT_VARIANTS } from "../lib/catalog";

const prisma = new PrismaClient();

async function main() {
  for (const v of DEFAULT_VARIANTS) {
    // Bestaande prijzen (in beheer aangepast) blijven staan.
    await prisma.variant.upsert({ where: { sku: v.sku }, update: {}, create: v });
  }
  await prisma.inventory.upsert({ where: { id: "main" }, update: {}, create: { id: "main", bags: 0 } });
  await prisma.coupon.upsert({ where: { code: "WELKOM10" }, update: {}, create: { code: "WELKOM10", percent: 10 } });
  console.log("Seed klaar: 3 pakketten, voorraad (0 als nieuw) en kortingscode WELKOM10.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
