import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/Reveal";
import { getCatalog } from "@/lib/catalog";

// Prijzen en voorraad komen uit de database; elke 5 minuten ververst.
export const revalidate = 300;

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  return (
    <CartProvider variants={catalog.variants} inStock={catalog.stockBags > 0}>
      <a href="#inhoud" className="skip-link">
        Naar de inhoud
      </a>
      <Header />
      <div id="inhoud">{children}</div>
      <Footer />
      <CartDrawer />
      <RevealObserver />
    </CartProvider>
  );
}
