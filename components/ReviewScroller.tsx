"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/** Horizontale rij reviews met een pijl links en rechts. */
export function ReviewScroller({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const move = (dir: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 20 : el.clientWidth;
    const perPage = Math.max(1, Math.floor(el.clientWidth / step));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step * perPage, behavior: reduce ? "auto" : "smooth" });
  };

  const hidden = edge.start && edge.end;

  return (
    <div className="rv-scroller">
      {hidden ? null : (
        <button type="button" className="rv-arrow rv-arrow--prev" onClick={() => move(-1)} disabled={edge.start} aria-label="Vorige reviews">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      )}
      <div className="rv-list" ref={list} tabIndex={0} role="region" aria-label="Reviews, horizontaal te scrollen">
        {children}
      </div>
      {hidden ? null : (
        <button type="button" className="rv-arrow rv-arrow--next" onClick={() => move(1)} disabled={edge.end} aria-label="Volgende reviews">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      )}
    </div>
  );
}
