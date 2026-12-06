import { headers } from "next/headers";
import { siteUrl } from "@/lib/shop-config";

/**
 * Basis-URL voor betaal-redirects en webhooks. In productie altijd de
 * ingestelde site-URL (nooit de vervalsbare Host-header); lokaal het adres
 * waarop je de site open hebt.
 */
export async function baseUrl(): Promise<string> {
  const env = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") return env || siteUrl;
  const host = (await headers()).get("host");
  if (host) return `${host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https"}://${host}`;
  return env || siteUrl;
}

/** Mollie kan alleen een publiek https-adres aanroepen. */
export function isPublicUrl(url: string): boolean {
  return url.startsWith("https://") && !/\/\/(localhost|127\.0\.0\.1)/.test(url);
}
