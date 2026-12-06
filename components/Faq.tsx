import type { FaqItem } from "@/lib/faq";

export function Faq({ items, className = "faq" }: { items: ReadonlyArray<FaqItem>; className?: string }) {
  return (
    <div className={className}>
      {items.map((item) => (
        <details key={item.q}>
          <summary>
            {item.q}
            <span className="plus" aria-hidden="true">
              +
            </span>
          </summary>
          <div className="answer">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
