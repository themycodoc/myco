"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import pouch from "@/public/images/pouch-front.jpg";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { createCheckout, quoteCart } from "@/app/(shop)/checkout/actions";
import { formatEuro } from "@/lib/money";
import { product, shipping } from "@/lib/shop-config";
import type { PricedCart } from "@/lib/pricing";

type Fields = Record<string, string>;

function Field({ name, label, errors, span = "", ...input }: { name: string; label: string; errors: Fields; span?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const error = errors[name];
  return (
    <div className={`field${span}${error ? " is-invalid" : ""}`}>
      <input id={`f-${name}`} name={name} placeholder=" " aria-invalid={!!error} aria-describedby={error ? `e-${name}` : undefined} {...input} />
      <label htmlFor={`f-${name}`}>{label}</label>
      <div className="err" id={`e-${name}`}>{error}</div>
    </div>
  );
}

export function CheckoutForm() {
  const cart = useCart();
  const [quote, setQuote] = useState<PricedCart | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [errors, setErrors] = useState<Fields>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const keyRef = useRef<string | null>(null);

  const items = useMemo(() => cart.items.map((i) => ({ sku: i.sku, quantity: i.qty })), [cart.items]);

  // Het overzicht komt van de server: die kent de actuele prijzen, voorraad en korting.
  const refresh = useCallback(
    async (code: string | null, announce: boolean) => {
      if (!items.length) {
        setQuote(null);
        return;
      }
      const result = await quoteCart(items, code);
      if (!result.ok) {
        setQuote(null);
        setMessage(result.error);
        return;
      }
      setQuote(result.cart);
      if (result.couponError) {
        setCouponCode(null);
        setCouponMsg({ ok: false, text: result.couponError });
      } else if (announce && result.cart.discountCode) {
        setCouponMsg({ ok: true, text: `Code ${result.cart.discountCode} toegepast: −${formatEuro(result.cart.discountCents)}` });
      }
    },
    [items],
  );

  useEffect(() => {
    if (cart.ready) void refresh(couponCode, false);
  }, [cart.ready, couponCode, refresh]);

  async function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCouponMsg(null);
    setCouponCode(code);
    await refresh(code, true);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !quote) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");
    setPending(true);
    setMessage(null);
    setErrors({});
    keyRef.current ??= crypto.randomUUID();

    try {
      const result = await createCheckout({
        customer: {
          firstName: text("firstName"),
          lastName: text("lastName"),
          email: text("email"),
          phone: text("phone"),
          street: text("street"),
          houseNumber: text("houseNumber"),
          zipCode: text("zipCode"),
          city: text("city"),
          country: text("country"),
        },
        items,
        couponCode: quote.discountCode,
        expectedTotalCents: quote.totalCents,
        acceptTerms: form.get("acceptTerms") === "on",
        newsletter: form.get("newsletter") === "on",
        idempotencyKey: keyRef.current,
        website: text("website"),
      });
      if (result.ok) {
        window.location.assign(result.url);
        return; // knop blijft bezet tot de betaalpagina laadt
      }
      keyRef.current = null;
      setMessage(result.message);
      if (result.code === "INVALID") {
        setErrors(result.fields);
        const first = Object.keys(result.fields)[0];
        if (first) document.getElementById(`f-${first}`)?.focus();
      }
      if (result.code === "PRICE_CHANGED") await refresh(couponCode, false);
    } catch {
      keyRef.current = null;
      setMessage("Er ging iets mis met de verbinding. Controleer je internet en probeer het opnieuw.");
    }
    setPending(false);
  }

  if (!cart.ready) return <div className="checkout-empty"><div className="spinner" /></div>;

  if (!cart.lines.length) {
    return (
      <div className="checkout-empty">
        <h2>Je winkelmand is leeg</h2>
        <p className="muted">Voeg eerst Mushroom Koffie toe om af te rekenen.</p>
        <Link href={`/${product.slug}`} className="btn btn--lg">Naar de shop <Icon name="arrow" /></Link>
      </div>
    );
  }

  const subtotal = quote?.subtotalCents ?? cart.subtotalCents;
  const shippingCents = quote?.shippingCents ?? cart.shippingCents;
  const total = quote?.totalCents ?? cart.subtotalCents + cart.shippingCents;

  return (
    <form className="checkout" onSubmit={onSubmit} noValidate>
      <div>
        {message ? <p className="notice notice--error" role="alert">{message}</p> : null}

        <fieldset className="fieldset">
          <h3><span className="n">1</span>Contactgegevens</h3>
          <div className="fields">
            <Field name="email" label="E-mailadres" type="email" autoComplete="email" required maxLength={120} errors={errors} span=" field--4" />
            <Field name="phone" label="Telefoon (optioneel)" type="tel" autoComplete="tel" maxLength={30} errors={errors} span=" field--2" />
          </div>
          <label className="check">
            <input type="checkbox" name="newsletter" />
            <span>Stuur mij af en toe recepten en acties per e-mail. Afmelden kan altijd.</span>
          </label>
        </fieldset>

        <fieldset className="fieldset">
          <h3><span className="n">2</span>Bezorgadres</h3>
          <div className="fields">
            <Field name="firstName" label="Voornaam" autoComplete="given-name" required maxLength={60} errors={errors} span=" field--3" />
            <Field name="lastName" label="Achternaam" autoComplete="family-name" required maxLength={60} errors={errors} span=" field--3" />
            <Field name="zipCode" label="Postcode" autoComplete="postal-code" required maxLength={10} errors={errors} span=" field--2" />
            <Field name="houseNumber" label="Huisnr. + toev." autoComplete="address-line2" required maxLength={12} errors={errors} span=" field--2" />
            <div className="field field--2">
              <select id="f-country" name="country" defaultValue="NL" autoComplete="country">
                {Object.entries(shipping.countries).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
              <label htmlFor="f-country">Land</label>
            </div>
            <Field name="street" label="Straat" autoComplete="address-line1" required maxLength={120} errors={errors} span=" field--3" />
            <Field name="city" label="Woonplaats" autoComplete="address-level2" required maxLength={80} errors={errors} span=" field--3" />
          </div>
        </fieldset>

        <fieldset className="fieldset">
          <h3><span className="n">3</span>Verzending &amp; betaling</h3>
          <div className="options">
            <div className="opt opt--row">
              <input type="radio" id="ship-std" name="ship" defaultChecked readOnly />
              <label htmlFor="ship-std">
                <span className="lft"><span className="radio" /><span><span className="opt__title">Thuisbezorgd met {shipping.carrier}</span><span className="opt__desc">{shipping.deliveryPromise}</span></span></span>
                <span className="rgt">{shippingCents === 0 ? "Gratis" : formatEuro(shippingCents)}</span>
              </label>
            </div>
          </div>
          <p className="muted" style={{ fontSize: ".9rem" }}>Na &lsquo;Bestellen en betalen&rsquo; kies je je betaalmethode in de beveiligde omgeving van Mollie.</p>
          <div className="pay-methods"><span className="pay-logo">iDEAL</span><span className="pay-logo">Bancontact</span><span className="pay-logo">Creditcard</span></div>
        </fieldset>

        <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>

      <aside className="summary" aria-label="Je bestelling">
        <h3>Je bestelling</h3>
        {cart.lines.map((line) => (
          <div className="line" key={line.variant.sku}>
            <div className="line__img">
              <Image src={pouch} alt="" sizes="64px" style={{ height: "86%", width: "auto" }} />
              <span className="q">{line.qty}</span>
            </div>
            <div>
              <h4>{product.name}</h4>
              <div className="line__meta">{line.variant.label}</div>
            </div>
            <div className="line__price">
              {line.compareTotalCents ? <s>{formatEuro(line.compareTotalCents)}</s> : null}
              {formatEuro(line.totalCents)}
            </div>
          </div>
        ))}

        <div className="coupon">
          <label htmlFor="coupon" className="sr-only">Kortingscode</label>
          <input
            id="coupon"
            placeholder="Kortingscode"
            value={couponInput}
            maxLength={32}
            autoComplete="off"
            onChange={(e) => setCouponInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              void applyCoupon();
            }}
          />
          <button type="button" className="btn btn--ghost" onClick={() => void applyCoupon()}>Toepassen</button>
        </div>
        <div className="coupon-msg" role="status" style={{ color: couponMsg ? (couponMsg.ok ? "var(--moss)" : "#b4472f") : undefined }}>{couponMsg?.text}</div>

        <div className="totals">
          <div className="drawer__row"><span>Subtotaal</span><span>{formatEuro(subtotal)}</span></div>
          {quote && quote.discountCents > 0 ? <div className="drawer__row"><span>Korting ({quote.discountCode})</span><span>−{formatEuro(quote.discountCents)}</span></div> : null}
          <div className="drawer__row"><span>Verzending</span><span>{shippingCents === 0 ? "Gratis" : formatEuro(shippingCents)}</span></div>
          <div className="drawer__row drawer__row--total"><span>Totaal</span><span>{formatEuro(total)}</span></div>
          <small>Inclusief {shipping.vatRatePercent}% btw{quote ? ` (${formatEuro(quote.vatCents)})` : ""}</small>
        </div>

        <label className="check">
          <input type="checkbox" name="acceptTerms" required aria-invalid={!!errors.acceptTerms} />
          <span>
            Ik ga akkoord met de <Link href="/algemene-voorwaarden" target="_blank" style={{ textDecoration: "underline" }}>algemene voorwaarden</Link> en weet dat ik alleen ongeopende zakken kan <Link href="/verzending-en-retour" target="_blank" style={{ textDecoration: "underline" }}>retourneren</Link>.
          </span>
        </label>
        {errors.acceptTerms ? <p className="form-error" role="alert">{errors.acceptTerms}</p> : null}

        <button type="submit" className="btn btn--block btn--lg" style={{ marginTop: 18 }} disabled={!quote} aria-busy={pending}>
          {pending ? "Bezig…" : <>Bestellen en betalen — {formatEuro(total)}</>}
        </button>
        <p className="secure"><Icon name="lock" />Beveiligde betaling via Mollie</p>
      </aside>
    </form>
  );
}
