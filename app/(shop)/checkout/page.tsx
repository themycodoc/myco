import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Afrekenen", robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return (
    <main className="container">
      <nav className="crumbs" style={{ marginTop: 28 }} aria-label="Kruimelpad"><Link href="/">Home</Link> / Afrekenen</nav>
      <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", margin: "10px 0 30px" }}>Afrekenen</h1>
      <CheckoutForm />
    </main>
  );
}
