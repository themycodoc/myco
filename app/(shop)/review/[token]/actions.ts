"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PAID_LIKE, TOKEN_PATTERN } from "@/lib/orders";
import { rateLimitIp } from "@/lib/rate-limit";
import { PhotoError, storeReviewPhoto } from "@/lib/review-photo";
import { sendOwnerNewReview } from "@/lib/email";

export type ReviewState = { ok: boolean; message: string; fields?: Record<string, string> } | null;

const schema = z.object({
  token: z.string().regex(TOKEN_PATTERN),
  rating: z.coerce.number().int().min(1, "Kies een aantal sterren.").max(5),
  name: z.string().trim().min(2, "Vul je voornaam in.").max(40),
  title: z.string().trim().max(70).default(""),
  text: z.string().trim().min(20, "Schrijf minimaal 20 tekens.").max(1200),
  consent: z.literal("on", "Vink dit aan om je review te plaatsen."),
});

export async function submitReview(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const parsed = schema.safeParse({
    token: formData.get("token"),
    rating: formData.get("rating") || 0,
    name: formData.get("name"),
    title: formData.get("title") ?? "",
    text: formData.get("text"),
    consent: formData.get("consent"),
  });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "Controleer de gemarkeerde velden.", fields };
  }
  const data = parsed.data;
  if (!(await rateLimitIp("review", 6, 60 * 60_000))) return { ok: false, message: "Te veel pogingen. Probeer het later opnieuw." };

  const order = await prisma.order.findUnique({ where: { reviewToken: data.token }, include: { review: true } });
  if (!order || !PAID_LIKE.has(order.status)) return { ok: false, message: "Deze reviewlink is niet (meer) geldig." };
  if (order.review) return { ok: false, message: "Voor deze bestelling is al een review geplaatst. Bedankt!" };

  let photoUrl: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    try {
      photoUrl = await storeReviewPhoto(photo);
    } catch (error) {
      if (error instanceof PhotoError) return { ok: false, message: error.message, fields: { photo: error.message } };
      console.error("[review] foto", error);
      return { ok: false, message: "De foto kon niet worden opgeslagen. Probeer het opnieuw of plaats je review zonder foto." };
    }
  }

  try {
    await prisma.review.create({ data: { orderId: order.id, name: data.name, rating: data.rating, title: data.title || null, text: data.text, photoUrl } });
  } catch (error) {
    console.error("[review] opslaan", error);
    return { ok: false, message: "Je review kon niet worden opgeslagen. Probeer het opnieuw." };
  }
  await sendOwnerNewReview({ name: data.name, rating: data.rating, text: data.text });
  return { ok: true, message: "Bedankt voor je review! We lezen hem na op taalgebruik en privacy en plaatsen hem daarna op de site." };
}
