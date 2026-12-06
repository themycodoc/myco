import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { TOKEN_PATTERN } from "@/lib/orders";

export const metadata: Metadata = { title: "Afmelden nieuwsbrief", robots: { index: false } };
export const dynamic = "force-dynamic";

async function unsubscribe(formData: FormData) {
  "use server";
  const token = String(formData.get("t") ?? "");
  if (!TOKEN_PATTERN.test(token)) return;
  await prisma.newsletterSubscriber.updateMany({ where: { token }, data: { unsubscribedAt: new Date() } });
}

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const subscriber = t && TOKEN_PATTERN.test(t) ? await prisma.newsletterSubscriber.findUnique({ where: { token: t } }) : null;

  return (
    <main className="container success">
      {!subscriber ? (
        <>
          <h1>Deze link werkt niet</h1>
          <p className="lead" style={{ marginInline: "auto" }}>Gebruik de afmeldlink onderaan een nieuwsbrief, of stuur ons een bericht.</p>
          <Link href="/contact" className="btn btn--lg">Contact</Link>
        </>
      ) : subscriber.unsubscribedAt ? (
        <>
          <h1>Je bent afgemeld</h1>
          <p className="lead" style={{ marginInline: "auto" }}>Je ontvangt geen nieuwsbrief meer van ons.</p>
          <Link href="/" className="btn btn--lg">Naar de homepage</Link>
        </>
      ) : (
        <>
          <h1>Afmelden voor de nieuwsbrief</h1>
          <p className="lead" style={{ marginInline: "auto" }}>Wil je geen mails meer ontvangen op {subscriber.email}?</p>
          <form action={unsubscribe}>
            <input type="hidden" name="t" value={subscriber.token} />
            <button className="btn btn--lg" type="submit">Ja, meld me af</button>
          </form>
        </>
      )}
    </main>
  );
}
