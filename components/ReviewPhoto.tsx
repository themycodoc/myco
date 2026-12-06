"use client";

import { useEffect, useState } from "react";

/** Reviewfoto met klik-om-te-vergroten. */
export function ReviewPhoto({ src, name }: { src: string; name: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" className="rv-photo" onClick={() => setOpen(true)} aria-label={`Foto van ${name} vergroten`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`Foto bij de review van ${name}`} loading="lazy" decoding="async" />
      </button>
      {open && (
        <button type="button" className="lightbox" onClick={() => setOpen(false)} aria-label="Sluiten">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={`Foto bij de review van ${name}`} />
        </button>
      )}
    </>
  );
}
