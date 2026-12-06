export function Stars({ value, label }: { value: number; label?: string }) {
  const rounded = Math.round(value);
  return (
    <span className="stars" role="img" aria-label={label ?? `${rounded} van 5 sterren`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className={i <= rounded ? "on" : undefined} aria-hidden="true">
          <use href="#i-star" />
        </svg>
      ))}
    </span>
  );
}
