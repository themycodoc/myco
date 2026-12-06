// Maakt een beheerder aan of zet een nieuw wachtwoord:
//   npm run admin:create -- jij@voorbeeld.nl
import { createInterface } from "node:readline/promises";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/password";

const prisma = new PrismaClient();

async function main() {
  const email = (process.argv[2] ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Geef een e-mailadres mee: npm run admin:create -- jij@voorbeeld.nl");

  let password = process.env.ADMIN_PASSWORD ?? "";
  if (!password) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    password = await rl.question("Wachtwoord (min. 12 tekens): ");
    rl.close();
  }
  if (password.length < 12) throw new Error("Het wachtwoord moet minimaal 12 tekens zijn.");

  const passwordHash = await hashPassword(password);
  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash, passwordChangedAt: new Date() },
    create: { email, passwordHash },
  });
  console.log(`Beheerder ${email} is klaar. Log in op /admin/login.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
