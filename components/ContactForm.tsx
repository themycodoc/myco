"use client";

import { useActionState } from "react";
import { Icon } from "@/components/Icons";
import { sendContact, type ContactState } from "@/app/(shop)/contact/actions";

export function ContactForm({ subjects }: { subjects: ReadonlyArray<string> }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, null);

  if (state?.ok) {
    return (
      <div className="order-box" style={{ margin: 0 }} role="status">
        <h3>Bericht verstuurd</h3>
        <p className="muted" style={{ margin: 0 }}>{state.message}</p>
      </div>
    );
  }

  const err = (field: string) => state?.fields?.[field];
  const cls = (field: string, extra = "") => `field${extra}${err(field) ? " is-invalid" : ""}`;

  return (
    <form action={action} noValidate>
      {state && !state.ok ? <p className="notice notice--error" role="alert">{state.message}</p> : null}
      <div className="fields">
        <div className={cls("name", " field--3")}>
          <input id="c-name" name="name" placeholder=" " required autoComplete="name" maxLength={80} aria-invalid={!!err("name")} />
          <label htmlFor="c-name">Naam</label>
          <div className="err">{err("name")}</div>
        </div>
        <div className={cls("email", " field--3")}>
          <input id="c-email" name="email" type="email" placeholder=" " required autoComplete="email" maxLength={120} aria-invalid={!!err("email")} />
          <label htmlFor="c-email">E-mailadres</label>
          <div className="err">{err("email")}</div>
        </div>
        <div className="field">
          <select id="c-subject" name="subject" defaultValue={subjects[0]}>
            {subjects.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <label htmlFor="c-subject">Onderwerp</label>
        </div>
        <div className={cls("message")}>
          <textarea id="c-message" name="message" placeholder=" " required maxLength={4000} aria-invalid={!!err("message")} />
          <label htmlFor="c-message">Je bericht</label>
          <div className="err">{err("message")}</div>
        </div>
      </div>
      <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn btn--lg" type="submit" style={{ marginTop: 18 }} aria-busy={pending}>
        {pending ? "Versturen…" : "Verstuur bericht"} <Icon name="arrow" />
      </button>
    </form>
  );
}
