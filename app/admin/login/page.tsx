import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { rateLimitIp } from "@/lib/rate-limit";
import { createSession, getAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Beheer — inloggen", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// Voor onbekende e-mailadressen vergelijken we met een nep-hash, zodat de
// reactietijd niet verraadt of een account bestaat.
let dummyHash: Promise<string> | null = null;

async function login(formData: FormData) {
  "use server";
  // Bij een databasefout weigert de limiter (failOpen = false): liever even niet inloggen dan onbeperkt raden.
  if (!(await rateLimitIp("admin-login", 6, 15 * 60_000, false))) {
    // Onderscheid een echte blokkade van een database die niet antwoordt.
    const dbOk = await prisma.rateLimit.count().then(() => true, () => false);
    redirect(dbOk ? "/admin/login?fout=limiet" : "/admin/login?fout=db");
  }
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = email ? await prisma.adminUser.findUnique({ where: { email } }) : null;
  dummyHash ??= hashPassword("niet-bestaand-account");
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash));
  if (!user || !valid) redirect("/admin/login?fout=1");
  try {
    await createSession(user);
  } catch (error) {
    // Vrijwel altijd: AUTH_SECRET ontbreekt of is korter dan 32 tekens.
    console.error("[admin-login] sessie aanmaken mislukt", error);
    redirect("/admin/login?fout=config");
  }
  redirect("/admin");
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ fout?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  const { fout } = await searchParams;
  return (
    <main className="admin">
      <div className="container login">
        <h1>Beheer</h1>
        {fout ? (
          <p className="notice notice--error" role="alert">
            {fout === "limiet"
              ? "Te veel pogingen. Probeer het over een kwartier opnieuw."
              : fout === "config"
                ? "Je gegevens kloppen, maar AUTH_SECRET ontbreekt in Vercel of is korter dan 32 tekens. Voeg hem toe en deploy opnieuw."
                : fout === "db"
                ? "De database is niet bereikbaar. Controleer DATABASE_URL en de logs in Vercel."
                : "E-mailadres of wachtwoord klopt niet."}
          </p>
        ) : null}
        <form action={login} className="card" style={{ display: "grid", gap: 14 }}>
          <label className="lbl">E-mailadres<input className="input" type="email" name="email" required autoComplete="username" /></label>
          <label className="lbl">Wachtwoord<input className="input" type="password" name="password" required autoComplete="current-password" /></label>
          <button className="btn" type="submit">Inloggen</button>
        </form>
      </div>
    </main>
  );
}
