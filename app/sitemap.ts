import type { MetadataRoute } from "next";
import { product, siteUrl } from "@/lib/shop-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Array<[string, number]> = [
    ["", 1],
    [`/${product.slug}`, 0.9],
    ["/over-ons", 0.6],
    ["/veelgestelde-vragen", 0.6],
    ["/contact", 0.4],
    ["/verzending-en-retour", 0.3],
    ["/algemene-voorwaarden", 0.2],
    ["/privacy", 0.2],
  ];
  return pages.map(([path, priority]) => ({ url: `${siteUrl}${path}`, changeFrequency: "weekly", priority }));
}
