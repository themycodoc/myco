import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { del, put } from "@vercel/blob";

const MAX_BYTES = 3.5 * 1024 * 1024;
const LOCAL_DIR = path.join(process.cwd(), "public", "uploads", "reviews");

export class PhotoError extends Error {}

export function photoStorageAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN) || process.env.NODE_ENV !== "production";
}

/**
 * Controleert en bewaart een reviewfoto. De foto wordt altijd opnieuw
 * gecodeerd (JPEG, max. 1400 px): dat haalt locatiegegevens (EXIF) eruit en
 * voorkomt dat er iets anders dan een afbeelding wordt opgeslagen.
 */
export async function storeReviewPhoto(file: File): Promise<string> {
  if (file.size > MAX_BYTES) throw new PhotoError("De foto is te groot (max. 3,5 MB).");
  let jpeg: Buffer;
  try {
    jpeg = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
  } catch {
    throw new PhotoError("Dit bestand is geen geldige foto. Gebruik een JPG of PNG.");
  }

  const name = `${randomBytes(12).toString("hex")}.jpg`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`reviews/${name}`, jpeg, { access: "public", contentType: "image/jpeg", addRandomSuffix: false });
    return blob.url;
  }
  if (process.env.NODE_ENV === "production") throw new PhotoError("Foto's uploaden is tijdelijk niet mogelijk. Plaats je review zonder foto.");
  await mkdir(LOCAL_DIR, { recursive: true });
  await writeFile(path.join(LOCAL_DIR, name), jpeg);
  return `/uploads/reviews/${name}`;
}

export async function deleteReviewPhoto(url: string | null): Promise<void> {
  if (!url) return;
  try {
    if (url.startsWith("https://") && process.env.BLOB_READ_WRITE_TOKEN) await del(url);
    else if (/^\/uploads\/reviews\/[a-f0-9]{24}\.jpg$/.test(url)) await unlink(path.join(LOCAL_DIR, path.basename(url)));
  } catch (error) {
    console.error("[review-photo] verwijderen mislukt", error);
  }
}
