import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { mollieConfigured } from "@/lib/mollie";
import { applyPayment } from "@/lib/order-sync";
import { TOKEN_PATTERN } from "@/lib/orders";
import { formatEuro } from "@/lib/money";

export const metadata: Metadata = { title: "Testbetaling", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Alleen lokaal en alleen zolang er geen Mollie-sleutel is ingesteld. */
function testModeAllowed(): boolean {
  return process.env.NODE_ENV !== "production" && !mollieConfigured();
}

async function simulate(formData: FormData) {
  "use server";
  if (!testModeAllowed()) notFound();
  const token = String(formData.get("t") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!TOKEN_PATTERN.test(token) || !["paid", "failed", "canceled"].includes(status)) notFound();
  const order = await prisma.order.findUnique({ where: { publicToken: token } });
  if (!order) notFound();
  await applyPayment(order.id, { id: `test_${order.id}`, status, amountCents: order.totalCents, currency: "EUR", method: "testbetaling", paidAt: new Date(), refundedCents: 0 });
  redirect(`/checkout/afgerond?t=${token}`);
}

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  if (!testModeAllowed()) notFound();
  const { t } = await searchParams;
  const order = t && TOKEN_PATTERN.test(t) ? await prisma.order.findUnique({ where: { publicToken: t } }) : null;
  if (!order) notFound();

  return (
    <main className="container success">
      <p className="notice notice--warn"><b>Testmodus</b>Er is geen Mollie-sleutel ingesteld. Deze pagina bestaat alleen lokaal en vervangt het betaalscherm van Mollie.</p>
      <h1>Testbetaling</h1>
      <p className="lead" style={{ marginInline: "auto" }}>Bestelling {order.orderNumber} — {formatEuro(order.totalCents)}</p>
      <form action={simulate} style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 26 }}>
        <input type="hidden" name="t" value={order.publicToken} />
        <button className="btn btn--lg" name="status" value="paid">Betaling gelukt</button>
        <button className="btn btn--ghost btn--lg" name="status" value="failed">Betaling mislukt</button>
        <button className="btn btn--ghost btn--lg" name="status" value="canceled">Geannuleerd</button>
      </form>
    </main>
  );
}
