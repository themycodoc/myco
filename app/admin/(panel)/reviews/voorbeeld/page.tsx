import type { Metadata } from "next";
import Link from "next/link";
import { Reviews } from "@/components/Reviews";

export const metadata: Metadata = { title: "Voorbeeld reviewblok" };

/**
 * Laat zien hoe het reviewblok eruitziet als er reviews zijn. Alleen zichtbaar
 * voor ingelogde beheerders (het beheer-layout dwingt de login af); klanten
 * zien deze voorbeeldteksten nooit.
 */
export default function ReviewPreviewPage() {
  return (
    <>
      <p style={{ marginBottom: 8 }}>
        <Link href="/admin/reviews">← Terug naar reviews</Link>
      </p>
      <h1>Zo ziet het reviewblok eruit</h1>
      <p className="muted" style={{ maxWidth: 640 }}>
        Voorbeeldteksten om de opmaak te bekijken. Alleen jij ziet deze pagina; in de winkel verschijnen uitsluitend goedgekeurde reviews van klanten.
      </p>

      <h2 style={{ marginTop: 40 }}>Op de productpagina</h2>
      <div style={{ background: "var(--cream-2)", borderRadius: 24, padding: "32px 20px", marginTop: 16 }}>
        <Reviews preview />
      </div>

      <h2 style={{ marginTop: 48 }}>Op de homepage (drie nieuwste)</h2>
      <div style={{ background: "var(--cream-2)", borderRadius: 24, padding: "32px 20px", marginTop: 16 }}>
        <Reviews compact preview />
      </div>
    </>
  );
}
