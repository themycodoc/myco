"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimitIp } from "@/lib/rate-limit";
import { sendContactMessage } from "@/lib/email";
import { CONTACT_SUBJECTS } from "@/lib/contact";


export type ContactState = { ok: boolean; message: string; fields?: Record<string, string> } | null;

const schema = z.object({
  name: z.string().trim().min(2, "Vul je naam in.").max(80),
  email: z.string().trim().toLowerCase().email("Vul een geldig e-mailadres in.").max(120),
  subject: z.enum(CONTACT_SUBJECTS),
  message: z.string().trim().min(10, "Schrijf een bericht van minimaal 10 tekens.").max(4000),
});

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: bots vullen dit verborgen veld in. We doen alsof het gelukt is.
  if (String(formData.get("website") ?? "")) return { ok: true, message: "Bedankt voor je bericht!" };

  const parsed = schema.safeParse({ name: formData.get("name"), email: formData.get("email"), subject: formData.get("subject"), message: formData.get("message") });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "Controleer de gemarkeerde velden.", fields };
  }
  if (!(await rateLimitIp("contact", 5, 60 * 60_000))) return { ok: false, message: "Je hebt net al een paar berichten gestuurd. Probeer het later opnieuw." };

  try {
    await prisma.contactMessage.create({ data: parsed.data });
  } catch (error) {
    console.error("[contact]", error);
    return { ok: false, message: "Je bericht kon niet worden opgeslagen. Probeer het opnieuw of mail ons direct." };
  }
  // Het bericht staat in het beheer; de mail naar de winkel is een extra seintje.
  await sendContactMessage(parsed.data);
  return { ok: true, message: "Bedankt voor je bericht! We reageren binnen 24 uur op werkdagen." };
}
