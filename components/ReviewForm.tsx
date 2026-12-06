"use client";

import { useActionState, useRef, useState } from "react";
import { Icon } from "@/components/Icons";
import { submitReview, type ReviewState } from "@/app/(shop)/review/[token]/actions";

/** Verkleint de foto in de browser, zodat uploaden ook op mobiel snel gaat. */
async function shrink(file: File, max = 1400): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("geen afbeelding");
  return new File([blob], "review.jpg", { type: "image/jpeg" });
}

export function ReviewForm({ token, firstName, photosEnabled }: { token: string; firstName: string; photosEnabled: boolean }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (state?.ok) {
    return (
      <div className="rv-form center" role="status">
        <div className="success__icon"><Icon name="tick" /></div>
        <h2>Review ontvangen</h2>
        <p className="muted" style={{ margin: 0 }}>{state.message}</p>
      </div>
    );
  }

  const err = (field: string) => state?.fields?.[field];

  async function onPhoto() {
    const input = fileRef.current;
    const file = input?.files?.[0];
    setPhotoError(null);
    if (!input || !file) return;
    try {
      const small = await shrink(file);
      const transfer = new DataTransfer();
      transfer.items.add(small);
      input.files = transfer.files;
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(small);
      });
    } catch {
      input.value = "";
      setPreview(null);
      setPhotoError("Deze foto kon niet worden geladen. Probeer een JPG of PNG.");
    }
  }

  function removePhoto() {
    if (fileRef.current) fileRef.current.value = "";
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  }

  return (
    <form className="rv-form" action={action} noValidate>
      {state && !state.ok ? <p className="notice notice--error" role="alert">{state.message}</p> : null}
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="rating" value={rating || ""} />

      <div className="rv-rate" role="radiogroup" aria-label="Jouw beoordeling">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} ${i === 1 ? "ster" : "sterren"}`} onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}>
            <svg viewBox="0 0 20 20" className={i <= (hover || rating) ? "on" : undefined} aria-hidden="true"><use href="#i-star" /></svg>
          </button>
        ))}
      </div>
      {err("rating") ? <p className="form-error" role="alert" style={{ marginTop: -12 }}>{err("rating")}</p> : null}

      <div className="fields">
        <div className={`field field--3${err("name") ? " is-invalid" : ""}`}>
          <input id="rv-name" name="name" placeholder=" " required maxLength={40} defaultValue={firstName} autoComplete="given-name" />
          <label htmlFor="rv-name">Voornaam (zichtbaar bij je review)</label>
          <div className="err">{err("name")}</div>
        </div>
        <div className="field field--3">
          <input id="rv-title" name="title" placeholder=" " maxLength={70} />
          <label htmlFor="rv-title">Titel (optioneel)</label>
        </div>
        <div className={`field${err("text") ? " is-invalid" : ""}`}>
          <textarea id="rv-text" name="text" placeholder=" " required minLength={20} maxLength={1200} />
          <label htmlFor="rv-text">Jouw ervaring</label>
          <div className="err">{err("text")}</div>
        </div>
      </div>

      {photosEnabled ? (
        <div className="rv-upload">
          <label className="btn btn--ghost" htmlFor="rv-photo">{preview ? "Andere foto" : "Foto toevoegen"}</label>
          <input id="rv-photo" ref={fileRef} name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/heic" className="sr-only" onChange={() => void onPhoto()} />
          {preview ? (
            <div className="rv-preview">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Voorbeeld van je foto" />
              <button type="button" onClick={removePhoto} aria-label="Foto verwijderen">×</button>
            </div>
          ) : (
            <span className="rv-upload__hint">Optioneel · een foto van jouw zak of kop koffie</span>
          )}
        </div>
      ) : null}
      {photoError || err("photo") ? <p className="form-error" role="alert">{photoError ?? err("photo")}</p> : null}

      <label className="check" style={{ marginTop: 20 }}>
        <input type="checkbox" name="consent" required />
        <span>Dit is mijn eigen, eerlijke ervaring. Ik geef toestemming om mijn voornaam, review en foto op de website te tonen.</span>
      </label>
      {err("consent") ? <p className="form-error" role="alert">{err("consent")}</p> : null}

      <button className="btn btn--lg" type="submit" style={{ marginTop: 22 }} aria-busy={pending}>
        {pending ? "Versturen…" : "Review plaatsen"} <Icon name="arrow" />
      </button>
    </form>
  );
}
