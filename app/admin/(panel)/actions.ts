"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { destroySession, requireAdmin } from "@/lib/session";
import { normalizeCouponCode } from "@/lib/catalog";
import { sendShipped } from "@/lib/email";
import { sendPendingConfirmation } from "@/lib/order-sync";
import { sendInvite } from "@/lib/review-invites";
import { deleteReviewPhoto } from "@/lib/review-photo";
import { PAID_LIKE } from "@/lib/orders";

const id = z.string().min(1).max(40);

/** "29,95" of "29.95" → 2995. */
function euroToCents(raw: FormDataEntryValue | null): number | null {
  const text = String(raw ?? "").trim().replace("€", "").replace(/\s/g, "").replace(",", ".");
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(text)) return null;
  return Math.round(Number(text) * 100);
}

function back(path: string, melding: string): never {
  redirect(`${path}?melding=${encodeURIComponent(melding)}`);
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

// ─── Bestellingen ────────────────────────────────────────────

export async function markShipped(formData: FormData) {
  await requireAdmin();
  const orderId = id.parse(formData.get("id"));
  const path = `/admin/bestellingen/${orderId}`;
  const trackingCode = String(formData.get("trackingCode") ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 40);
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || !PAID_LIKE.has(order.status)) back(path, "Alleen betaalde bestellingen kunnen verzonden worden.");

  const trackingUrl = trackingCode ? `https://jouw.postnl.nl/track-and-trace/${trackingCode}-${order.country}-${order.zipCode.replace(/\s/g, "")}` : null;
  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { fulfillmentStatus: "shipped", shippedAt: order.shippedAt ?? new Date(), trackingCode: trackingCode || null, trackingUrl },
    include: { items: true },
  });
  revalidatePath("/admin", "layout");
  if (formData.get("notify") !== "on") back(path, "Gemarkeerd als verzonden (geen mail verstuurd).");
  const sent = await sendShipped(updated);
  back(path, sent ? "Gemarkeerd als verzonden en de klant is gemaild." : "Gemarkeerd als verzonden, maar de mail kon niet worden verstuurd (controleer SMTP).");
}

export async function setFulfillment(formData: FormData) {
  await requireAdmin();
  const orderId = id.parse(formData.get("id"));
  const status = z.enum(["pending", "shipped", "delivered", "returned"]).parse(formData.get("status"));
  await prisma.order.update({ where: { id: orderId }, data: { fulfillmentStatus: status } });
  revalidatePath("/admin", "layout");
}

export async function saveNote(formData: FormData) {
  await requireAdmin();
  const orderId = id.parse(formData.get("id"));
  await prisma.order.update({ where: { id: orderId }, data: { adminNote: String(formData.get("note") ?? "").trim().slice(0, 2000) || null } });
  revalidatePath(`/admin/bestellingen/${orderId}`);
}

export async function resendConfirmation(formData: FormData) {
  await requireAdmin();
  const orderId = id.parse(formData.get("id"));
  await prisma.order.updateMany({ where: { id: orderId, status: { in: [...PAID_LIKE] } }, data: { confirmationSentAt: null } });
  const sent = await sendPendingConfirmation(orderId);
  back(`/admin/bestellingen/${orderId}`, sent ? "Bevestiging opnieuw verstuurd." : "De bevestiging kon niet worden verstuurd (controleer SMTP).");
}

export async function inviteReview(formData: FormData) {
  await requireAdmin();
  const orderId = id.parse(formData.get("id"));
  const result = await sendInvite(orderId);
  const text = { sent: "Review-uitnodiging verstuurd.", skipped: "Niet verstuurd: de bestelling is niet betaald of heeft al een review.", failed: "De uitnodiging kon niet worden verstuurd (controleer SMTP)." }[result];
  back(`/admin/bestellingen/${orderId}`, text);
}

// ─── Reviews ─────────────────────────────────────────────────

export async function moderateReview(formData: FormData) {
  await requireAdmin();
  const reviewId = id.parse(formData.get("id"));
  const decision = z.enum(["approve", "reject", "delete"]).parse(formData.get("decision"));
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) return;
  if (decision === "delete") {
    await prisma.review.delete({ where: { id: reviewId } });
    await deleteReviewPhoto(review.photoUrl);
  } else {
    await prisma.review.update({
      where: { id: reviewId },
      data: decision === "approve" ? { status: "approved", publishedAt: review.publishedAt ?? new Date() } : { status: "rejected" },
    });
  }
  revalidatePath("/", "layout");
}

// ─── Producten, voorraad, kortingscodes ──────────────────────

export async function updateVariant(formData: FormData) {
  await requireAdmin();
  const variantId = id.parse(formData.get("id"));
  const priceCents = euroToCents(formData.get("price"));
  const compareRaw = String(formData.get("compare") ?? "").trim();
  const compareAtCents = compareRaw ? euroToCents(compareRaw) : null;
  if (priceCents === null || priceCents < 100) back("/admin/producten", "Ongeldige prijs. Gebruik bijvoorbeeld 29,95.");
  if (compareRaw && (compareAtCents === null || compareAtCents <= priceCents)) back("/admin/producten", "De 'van'-prijs moet hoger zijn dan de verkoopprijs (of leeg).");
  await prisma.variant.update({ where: { id: variantId }, data: { priceCents, compareAtCents, active: formData.get("active") === "on" } });
  revalidatePath("/", "layout");
  back("/admin/producten", "Pakket opgeslagen.");
}

export async function updateStock(formData: FormData) {
  await requireAdmin();
  const bags = z.coerce.number().int().min(0).max(100000).safeParse(formData.get("bags"));
  if (!bags.success) back("/admin/producten", "Vul een geheel aantal zakken in.");
  await prisma.inventory.upsert({ where: { id: "main" }, update: { bags: bags.data }, create: { id: "main", bags: bags.data } });
  revalidatePath("/", "layout");
  back("/admin/producten", "Voorraad opgeslagen.");
}

export async function createCoupon(formData: FormData) {
  await requireAdmin();
  const code = normalizeCouponCode(String(formData.get("code") ?? ""));
  const percent = z.coerce.number().int().min(1).max(90).safeParse(formData.get("percent"));
  if (code.length < 3 || !percent.success) back("/admin/producten", "Vul een code (min. 3 tekens) en een percentage van 1–90 in.");
  try {
    await prisma.coupon.create({ data: { code, percent: percent.data } });
  } catch {
    back("/admin/producten", "Deze code bestaat al.");
  }
  back("/admin/producten", `Kortingscode ${code} aangemaakt.`);
}

export async function toggleCoupon(formData: FormData) {
  await requireAdmin();
  const code = normalizeCouponCode(String(formData.get("code") ?? ""));
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (coupon) await prisma.coupon.update({ where: { code }, data: { active: !coupon.active } });
  revalidatePath("/admin/producten");
}

// ─── Berichten ───────────────────────────────────────────────

export async function toggleMessage(formData: FormData) {
  await requireAdmin();
  const messageId = id.parse(formData.get("id"));
  const message = await prisma.contactMessage.findUnique({ where: { id: messageId } });
  if (message) await prisma.contactMessage.update({ where: { id: messageId }, data: { handled: !message.handled } });
  revalidatePath("/admin", "layout");
}
