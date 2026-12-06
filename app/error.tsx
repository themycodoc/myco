"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="container success">
      <h1>Er ging iets mis</h1>
      <p className="lead" style={{ marginInline: "auto" }}>Dat is onze fout. Probeer het opnieuw; blijft het misgaan, mail ons dan even.</p>
      <button type="button" className="btn btn--lg" onClick={reset}>Opnieuw proberen</button>
    </main>
  );
}
