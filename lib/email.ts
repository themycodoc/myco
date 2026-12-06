import nodemailer, { type Transporter } from "nodemailer";
import type { Order, OrderItem } from "@prisma/client";
import { business, shipping, siteUrl } from "@/lib/shop-config";
import { formatEuro } from "@/lib/money";

export type OrderWithItems = Order & { items: OrderItem[] };

let transporter: Transporter | null = null;

export function mailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter(): Transporter {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

const from = () => process.env.MAIL_FROM || `${business.name} <${business.email}>`;
const owner = () => process.env.MAIL_OWNER || business.email;

type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string };

/** Verstuurt een mail. Geeft false terug (en gooit niet) als het niet lukte. */
async function send(mail: Mail): Promise<boolean> {
  if (!mailConfigured()) {
    console.warn(`[mail] niet verstuurd (SMTP niet ingesteld): "${mail.subject}"`);
    return false;
  }
  try {
    await getTransporter().sendMail({ from: from(), ...mail });
    return true;
  } catch (error) {
    console.error(`[mail] versturen mislukt: "${mail.subject}"`, error);
    return false;
  }
}

export function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

function layout(heading: string, body: string): string {
  return `<!doctype html><html lang="nl"><body style="margin:0;background:#f6f0e6;font-family:Arial,Helvetica,sans-serif;color:#2a1c14;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f0e6;padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf9;border-radius:18px;overflow:hidden;">
<tr><td style="background:#2a1c14;color:#f6f0e6;padding:22px 32px;font-family:Georgia,serif;font-size:20px;letter-spacing:.02em;">${esc(business.name)}</td></tr>
<tr><td style="padding:32px;">
<h1 style="font-family:Georgia,serif;font-weight:500;font-size:26px;line-height:1.2;margin:0 0 16px;">${heading}</h1>
${body}
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #eadfcd;font-size:12px;line-height:1.6;color:#7a6a5c;">
${esc(business.name)} · <a href="mailto:${esc(business.email)}" style="color:#7a6a5c;">${esc(business.email)}</a>${business.kvk ? ` · KvK ${esc(business.kvk)}` : ""}
</td></tr></table></td></tr></table></body></html>`;
}

const p = (html: string) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;">${html}</p>`;
const button = (href: string, label: string) =>
  `<p style="margin:24px 0;"><a href="${esc(href)}" style="display:inline-block;background:#2a1c14;color:#f6f0e6;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:999px;font-size:15px;">${esc(label)}</a></p>`;

function orderTable(order: OrderWithItems): string {
  const row = (label: string, value: string, bold = false) =>
    `<tr><td style="padding:6px 0;font-size:14px;${bold ? "font-weight:bold;" : ""}">${label}</td><td align="right" style="padding:6px 0;font-size:14px;${bold ? "font-weight:bold;" : ""}">${value}</td></tr>`;
  const items = order.items.map((i) => row(`${i.quantity} × ${esc(i.name)}`, formatEuro(i.unitCents * i.quantity))).join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;border-top:1px solid #eadfcd;border-bottom:1px solid #eadfcd;padding:8px 0;">
${items}
${order.discountCents ? row(`Korting${order.discountCode ? ` (${esc(order.discountCode)})` : ""}`, `−${formatEuro(order.discountCents)}`) : ""}
${row("Verzending", order.shippingCents ? formatEuro(order.shippingCents) : "Gratis")}
${row("Totaal (incl. btw)", formatEuro(order.totalCents), true)}
${row(`Waarvan ${shipping.vatRatePercent}% btw`, formatEuro(order.vatCents))}
</table>`;
}

function addressBlock(order: Order): string {
  return `${esc(order.firstName)} ${esc(order.lastName)}<br>${esc(order.street)} ${esc(order.houseNumber)}<br>${esc(order.zipCode)} ${esc(order.city)}<br>${esc(shipping.countries[order.country as keyof typeof shipping.countries] ?? order.country)}`;
}

function orderText(order: OrderWithItems): string {
  const lines = order.items.map((i) => `${i.quantity} x ${i.name}: ${formatEuro(i.unitCents * i.quantity)}`);
  if (order.discountCents) lines.push(`Korting: -${formatEuro(order.discountCents)}`);
  lines.push(`Verzending: ${order.shippingCents ? formatEuro(order.shippingCents) : "gratis"}`, `Totaal: ${formatEuro(order.totalCents)}`);
  return lines.join("\n");
}

export function sendOrderConfirmation(order: OrderWithItems): Promise<boolean> {
  const html = layout(
    `Bedankt voor je bestelling, ${esc(order.firstName)}!`,
    p(`We hebben je betaling ontvangen en maken je pakket klaar. Je bestelnummer is <b>${esc(order.orderNumber)}</b>.`) +
      orderTable(order) +
      p(`<b>Bezorgadres</b><br>${addressBlock(order)}`) +
      p(`Zodra je pakket onderweg is, krijg je een mail met de track & trace. ${esc(shipping.deliveryPromise)}.`) +
      p(`Vragen? Beantwoord deze mail of schrijf naar <a href="mailto:${esc(business.email)}" style="color:#6b4a33;">${esc(business.email)}</a>.`),
  );
  const text = `Bedankt voor je bestelling, ${order.firstName}!\n\nBestelnummer: ${order.orderNumber}\n\n${orderText(order)}\n\nZodra je pakket onderweg is, krijg je een mail met de track & trace.\n\n${business.name}`;
  return send({ to: order.email, subject: `Bevestiging van je bestelling ${order.orderNumber}`, html, text, replyTo: owner() });
}

export function sendOwnerNewOrder(order: OrderWithItems): Promise<boolean> {
  const html = layout(
    `Nieuwe bestelling ${esc(order.orderNumber)}`,
    orderTable(order) +
      p(`<b>Klant</b><br>${addressBlock(order)}<br>${esc(order.email)}${order.phone ? `<br>${esc(order.phone)}` : ""}`) +
      button(`${siteUrl}/admin/bestellingen/${order.id}`, "Open in beheer"),
  );
  const text = `Nieuwe bestelling ${order.orderNumber}\n\n${orderText(order)}\n\n${order.firstName} ${order.lastName}, ${order.email}\n${siteUrl}/admin/bestellingen/${order.id}`;
  return send({ to: owner(), subject: `Nieuwe bestelling ${order.orderNumber} — ${formatEuro(order.totalCents)}`, html, text, replyTo: order.email });
}

export function sendShipped(order: OrderWithItems): Promise<boolean> {
  const track = order.trackingUrl
    ? button(order.trackingUrl, "Volg je pakket")
    : order.trackingCode
      ? p(`Track & trace-code: <b>${esc(order.trackingCode)}</b>`)
      : "";
  const html = layout(
    "Je bestelling is onderweg",
    p(`Goed nieuws, ${esc(order.firstName)}: je bestelling <b>${esc(order.orderNumber)}</b> is overgedragen aan ${esc(shipping.carrier)}.`) +
      track +
      p(`<b>Bezorgadres</b><br>${addressBlock(order)}`) +
      p("Geniet van je eerste kop!"),
  );
  const text = `Je bestelling ${order.orderNumber} is onderweg met ${shipping.carrier}.${order.trackingUrl ? `\nVolg je pakket: ${order.trackingUrl}` : order.trackingCode ? `\nTrack & trace: ${order.trackingCode}` : ""}\n\n${business.name}`;
  return send({ to: order.email, subject: `Je bestelling ${order.orderNumber} is onderweg`, html, text, replyTo: owner() });
}

export function sendReviewInvite(order: Order, token: string): Promise<boolean> {
  const url = `${siteUrl}/review/${token}`;
  const html = layout(
    `Hoe bevalt je Mushroom Koffie, ${esc(order.firstName)}?`,
    p("Je hebt je bestelling nu een tijdje in huis. We zijn benieuwd wat je ervan vindt — eerlijk, ook als het beter kan.") +
      p("Een review schrijven kost een minuut. Je mag er een foto bij doen van je kop koffie of de zak.") +
      button(url, "Schrijf een review") +
      p(`<span style="color:#7a6a5c;font-size:13px;">Je ontvangt deze eenmalige mail omdat je bij ons hebt besteld (${esc(order.orderNumber)}). We sturen geen herinnering.</span>`),
  );
  const text = `Hoe bevalt je Mushroom Koffie, ${order.firstName}?\n\nSchrijf in een minuut een review (met foto als je wilt):\n${url}\n\nJe ontvangt deze eenmalige mail omdat je bij ons hebt besteld (${order.orderNumber}).\n\n${business.name}`;
  return send({ to: order.email, subject: "Wat vind je van je Mushroom Koffie?", html, text, replyTo: owner() });
}

export function sendOwnerNewReview(review: { name: string; rating: number; text: string }): Promise<boolean> {
  const html = layout(
    "Nieuwe review ter beoordeling",
    p(`<b>${esc(review.name)}</b> gaf ${review.rating} van 5 sterren:`) + p(esc(review.text).replace(/\n/g, "<br>")) + button(`${siteUrl}/admin/reviews`, "Beoordeel in beheer"),
  );
  return send({ to: owner(), subject: `Nieuwe review (${review.rating}/5) van ${review.name}`, html, text: `${review.name} (${review.rating}/5):\n\n${review.text}\n\n${siteUrl}/admin/reviews` });
}

export function sendContactMessage(msg: { name: string; email: string; subject: string; message: string }): Promise<boolean> {
  const html = layout(`Contactformulier: ${esc(msg.subject)}`, p(`<b>${esc(msg.name)}</b> — ${esc(msg.email)}`) + p(esc(msg.message).replace(/\n/g, "<br>")));
  return send({ to: owner(), subject: `Contact: ${msg.subject} — ${msg.name}`, html, text: `${msg.name} <${msg.email}>\n\n${msg.message}`, replyTo: msg.email });
}

export function sendNewsletterConfirm(email: string, token: string): Promise<boolean> {
  const url = `${siteUrl}/nieuwsbrief/bevestigen?t=${token}`;
  const html = layout(
    "Bevestig je aanmelding",
    p("Leuk dat je de Myco-nieuwsbrief wilt ontvangen. Klik op de knop om je aanmelding te bevestigen; daarna tonen we je kortingscode.") +
      button(url, "Bevestig aanmelding") +
      p(`<span style="color:#7a6a5c;font-size:13px;">Heb je je niet aangemeld? Dan hoef je niets te doen.</span>`),
  );
  return send({ to: email, subject: "Bevestig je aanmelding voor de Myco-nieuwsbrief", html, text: `Bevestig je aanmelding voor de Myco-nieuwsbrief:\n${url}\n\nHeb je je niet aangemeld? Dan hoef je niets te doen.` });
}
