import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { logout } from "./actions";

export const metadata: Metadata = { title: { default: "Beheer", template: "%s — Beheer" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const NAV = [
  ["/admin", "Overzicht"],
  ["/admin/bestellingen", "Bestellingen"],
  ["/admin/reviews", "Reviews"],
  ["/admin/producten", "Producten & voorraad"],
  ["/admin/berichten", "Berichten"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="admin">
      <div className="admin__bar">
        <div className="container">
          <strong>The Myco Doc · beheer</strong>
          <nav className="admin__nav" aria-label="Beheer">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
            <Link href="/" target="_blank">Bekijk winkel ↗</Link>
          </nav>
          <form action={logout} style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ fontSize: ".8rem", color: "var(--sand)" }}>{admin.email}</span>
            <button className="btn btn--light btn--sm" type="submit">Uitloggen</button>
          </form>
        </div>
      </div>
      <main className="container admin__main">{children}</main>
    </div>
  );
}
