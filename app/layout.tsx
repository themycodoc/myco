import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { IconSprite } from "@/components/Icons";
import { business, siteUrl } from "@/lib/shop-config";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "The Myco Doc — Mushroom Koffie 7-in-1", template: "%s — The Myco Doc" },
  description: "Mushroom Koffie 7-in-1: instant Arabica koffie met Lion's Mane, Chaga, Reishi, Turkey Tail, Cordyceps, Shiitake en Maitake. Gratis verzending vanaf €40.",
  openGraph: { type: "website", locale: "nl_NL", siteName: business.name, images: [{ url: "/images/shot-studio.jpg", width: 896, height: 1200, alt: "The Myco Doc Mushroom Koffie 7-in-1" }] },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#2a1c14", width: "device-width", initialScale: 1, viewportFit: "cover" };

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: business.name,
  url: siteUrl,
  email: business.email,
  logo: `${siteUrl}/icon.svg`,
  sameAs: Object.values(business.socials).filter(Boolean),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <noscript>
          <style>{`.reveal{opacity:1;transform:none}`}</style>
        </noscript>
        <IconSprite />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} />
        <Analytics />
      </body>
    </html>
  );
}
