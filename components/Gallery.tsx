"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

export type GalleryImage = { src: StaticImageData; label: string; alt: string; contain?: boolean };

export function Gallery({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0]!;

  return (
    <div className="gallery">
      <div className="gallery__thumbs" role="tablist" aria-label="Productfoto's">
        {images.map((image, i) => (
          <button key={image.label} type="button" role="tab" aria-selected={i === index} aria-label={`Toon foto: ${image.label}`} className={i === index ? "is-active" : undefined} onClick={() => setIndex(i)}>
            <Image src={image.src} alt="" sizes="84px" />
          </button>
        ))}
      </div>
      <div className={`gallery__main${current.contain ? " is-back" : ""}`}>
        <span className="gallery__label">{current.label}</span>
        <Image key={current.label} src={current.src} alt={current.alt} priority={index === 0} sizes="(max-width: 880px) 100vw, 620px" placeholder="blur" />
      </div>
    </div>
  );
}
