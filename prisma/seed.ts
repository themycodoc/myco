import { PrismaClient } from "@prisma/client";
import { DEFAULT_VARIANTS } from "../lib/catalog";
import { hashPassword } from "../lib/password";

const prisma = new PrismaClient();

async function main() {
  for (const v of DEFAULT_VARIANTS) {
    // Bestaande prijzen (in beheer aangepast) blijven staan.
    await prisma.variant.upsert({ where: { sku: v.sku }, update: {}, create: v });
  }
  await prisma.inventory.upsert({ where: { id: "main" }, update: {}, create: { id: "main", bags: 0 } });
  await prisma.coupon.upsert({ where: { code: "WELKOM10" }, update: {}, create: { code: "WELKOM10", percent: 10 } });
  // Eerste beheerder: alleen als ADMIN_EMAIL en ADMIN_PASSWORD zijn gezet en het account nog niet bestaat.
  // Een bestaand wachtwoord wordt nooit overschreven; haal ADMIN_PASSWORD daarna weer weg.
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (email && password) {
    if (password.length < 12) throw new Error("ADMIN_PASSWORD moet minimaal 12 tekens zijn.");
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (!existing) {
      await prisma.adminUser.create({ data: { email, passwordHash: await hashPassword(password) } });
      console.log("Beheerder aangemaakt. Log in op /admin/login.");
    }
  }

  // Een nieuwe deploy heft een blokkade op de beheer-login op (handig als je jezelf hebt buitengesloten).
  await prisma.rateLimit.deleteMany({ where: { key: { startsWith: "admin-login:" } } });

  const admins = await prisma.adminUser.count();
  console.log(`Beheeraccounts in de database: ${admins}${admins ? "" : " — zet ADMIN_EMAIL en ADMIN_PASSWORD en deploy opnieuw."}`);
  console.log("Seed klaar: 3 pakketten, voorraad (0 als nieuw) en kortingscode WELKOM10.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
