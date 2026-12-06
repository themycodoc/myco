import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Melding } from "@/components/AdminBits";
import { createCoupon, toggleCoupon, updateStock, updateVariant } from "../actions";

export const metadata: Metadata = { title: "Producten & voorraad" };

const euro = (cents: number | null) => (cents === null ? "" : (cents / 100).toFixed(2).replace(".", ","));

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ melding?: string }> }) {
  const { melding } = await searchParams;
  const [variants, inventory, coupons] = await Promise.all([
    prisma.variant.findMany({ orderBy: { sort: "asc" } }),
    prisma.inventory.findUnique({ where: { id: "main" } }),
    prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <>
      <h1>Producten &amp; voorraad</h1>
      <Melding text={melding} />

      <div className="card">
        <h2>Voorraad</h2>
        <form action={updateStock} className="form-row">
          <label className="lbl">Zakken op voorraad<input className="input input--sm" name="bags" type="number" min={0} step={1} defaultValue={inventory?.bags ?? 0} required /></label>
          <button className="btn btn--sm" type="submit">Opslaan</button>
        </form>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: ".85rem" }}>Elke betaalde bestelling boekt automatisch af (Duo = 2 zakken, Trio = 3). Bij 0 toont de winkel &lsquo;tijdelijk uitverkocht&rsquo;.</p>
      </div>

      <div className="card">
        <h2>Pakketten en prijzen</h2>
        {variants.map((v) => (
          <form action={updateVariant} className="form-row" key={v.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
            <input type="hidden" name="id" value={v.id} />
            <div style={{ minWidth: 190 }}><b>{v.name}</b><br /><span className="muted" style={{ fontSize: ".85rem" }}>{v.label}</span></div>
            <label className="lbl">Prijs (€, incl. btw)<input className="input input--sm" name="price" defaultValue={euro(v.priceCents)} inputMode="decimal" required /></label>
            <label className="lbl">Van-prijs (optioneel)<input className="input input--sm" name="compare" defaultValue={euro(v.compareAtCents)} inputMode="decimal" /></label>
            <label className="check" style={{ margin: 0 }}><input type="checkbox" name="active" defaultChecked={v.active} /><span>Te koop</span></label>
            <button className="btn btn--ghost btn--sm" type="submit">Opslaan</button>
          </form>
        ))}
        <p className="muted" style={{ margin: "12px 0 0", fontSize: ".85rem" }}>Een van-prijs moet een prijs zijn die je echt hebt gevraagd (bij de pakketten: de optelsom van losse zakken).</p>
      </div>

      <div className="card">
        <h2>Kortingscodes</h2>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Code</th><th>Korting</th><th>Gebruikt</th><th>Status</th><th /></tr></thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code}>
                  <td><b>{c.code}</b></td>
                  <td>{c.percent}%</td>
                  <td>{c.uses}×</td>
                  <td>{c.active ? "Actief" : "Uit"}</td>
                  <td><form action={toggleCoupon}><input type="hidden" name="code" value={c.code} /><button className="btn btn--ghost btn--sm" type="submit">{c.active ? "Uitzetten" : "Aanzetten"}</button></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form action={createCoupon} className="form-row" style={{ marginTop: 16 }}>
          <label className="lbl">Nieuwe code<input className="input" name="code" placeholder="ZOMER15" maxLength={32} required /></label>
          <label className="lbl">Korting (%)<input className="input input--sm" name="percent" type="number" min={1} max={90} required /></label>
          <button className="btn btn--sm" type="submit">Aanmaken</button>
        </form>
      </div>
    </>
  );
}
