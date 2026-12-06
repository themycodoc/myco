"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateToken } from "@/lib/orders";
import { rateLimitIp } from "@/lib/rate-limit";
import { sendNewsletterConfirm } from "@/lib/email";

export type NewsletterState = { ok: boolean; message: string } | null;

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(120), website: z.string().max(0).optional() });

/** Aanmelden met double opt-in: pas na de klik in de mail staat iemand op de lijst. */
export async function subscribe(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const parsed = schema.safeParse({ email: formData.get("email"), website: formData.get("website") ?? undefined });
  if (!parsed.success) return { ok: false, message: "Vul een geldig e-mailadres in." };
  if (!(await rateLimitIp("newsletter", 5, 60 * 60_000))) return { ok: false, message: "Te veel pogingen. Probeer het later opnieuw." };

  const done: NewsletterState = { ok: true, message: "Bijna klaar: klik op de link in de mail die we je net stuurden om je aanmelding te bevestigen." };
  try {
    const { email } = parsed.data;
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    // Al bevestigd: zelfde antwoord, geen nieuwe mail (voorkomt adres-raden en spam).
    if (existing?.confirmedAt && !existing.unsubscribedAt) return done;
    const token = generateToken();
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { token, confirmedAt: null, unsubscribedAt: null },
      create: { email, token },
    });
    const sent = await sendNewsletterConfirm(email, token);
    if (!sent) return { ok: false, message: "We konden de bevestigingsmail niet versturen. Probeer het later opnieuw." };
    return done;
  } catch (error) {
    console.error("[newsletter]", error);
    return { ok: false, message: "Er ging iets mis. Probeer het later opnieuw." };
  }
}
