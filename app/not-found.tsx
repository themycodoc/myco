import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container success">
      <h1>Pagina niet gevonden</h1>
      <p className="lead" style={{ marginInline: "auto" }}>Deze pagina bestaat niet (meer). De koffie staat gelukkig nog wel klaar.</p>
      <Link href="/" className="btn btn--lg">Naar de homepage</Link>
    </main>
  );
}
