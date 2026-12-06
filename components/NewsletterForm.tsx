"use client";

import { useActionState } from "react";
import { subscribe, type NewsletterState } from "@/app/(shop)/nieuwsbrief/actions";

export function NewsletterForm() {
  const [state, action, pending] = useActionState<NewsletterState, FormData>(subscribe, null);

  if (state?.ok) {
    return (
      <p role="status" style={{ padding: "14px 0", margin: 0, color: "#fff", fontWeight: 600, position: "relative", zIndex: 1 }}>
        {state.message}
      </p>
    );
  }

  return (
    <>
      <form className="newsletter" action={action}>
        <label htmlFor="nl-email" className="sr-only">
          E-mailadres
        </label>
        <input id="nl-email" name="email" type="email" placeholder="Je e-mailadres" required autoComplete="email" />
        <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button className="btn btn--light" type="submit" aria-busy={pending}>
          Aanmelden
        </button>
      </form>
      <p className="form-note" role={state ? "alert" : undefined}>
        {state?.message ?? "Je bevestigt je aanmelding via een mail. Afmelden kan altijd."}
      </p>
    </>
  );
}
