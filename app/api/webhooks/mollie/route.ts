import { NextResponse, type NextRequest } from "next/server";
import { isMollieNotFound, MOLLIE_PAYMENT_ID } from "@/lib/mollie";
import { syncOrderByPaymentId } from "@/lib/order-sync";

export const dynamic = "force-dynamic";

// Mollie stuurt alleen { id }. Die vertrouwen we niet: de status halen we
// zelf vers op bij Mollie. Bij een fout antwoorden we 500, dan probeert
// Mollie het later opnieuw (de verwerking is idempotent).
export async function POST(request: NextRequest) {
  let id: FormDataEntryValue | null;
  try {
    id = (await request.formData()).get("id");
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (typeof id !== "string" || !MOLLIE_PAYMENT_ID.test(id)) return NextResponse.json({ ok: false }, { status: 400 });

  try {
    const status = await syncOrderByPaymentId(id);
    return NextResponse.json({ ok: true, status });
  } catch (error) {
    if (isMollieNotFound(error)) return NextResponse.json({ ok: true, status: null });
    console.error("[webhook] mollie", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
