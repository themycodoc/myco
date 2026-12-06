import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/shop-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/checkout", "/review", "/nieuwsbrief"] }],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
