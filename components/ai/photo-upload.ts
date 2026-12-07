/**
 * Search by photo, browser side: shared by the page /recherche-photo and the launcher panel. Both send the same
 * request to /api/ai/photo (same limit of requests, same checks); nothing here keeps the picture.
 */
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type PhotoPlace = {
  name: string;
  /** Name in Chinese (for the postmark). */
  nameZh: string;
  confidence: "low" | "medium" | "high";
  /** Circuits of the same kind of place (the page's list). */
  tours: string[];
  /** Circuits that show this very place. */
  through: string[];
  /** Closest circuits when none goes through it (same region, else same kind of place). */
  nearby: string[];
  region: "NORD" | "SAHEL" | "SUD" | null;
};

export type PhotoTour = {
  slug: string;
  reason: "photo" | "type";
  title: string;
  subtitle: string;
  region: string;
  days: number;
  priceEur: number;
  photo: { src: string; alt: string };
};

export type PhotoResult = {
  placeType: "desert" | "oasis" | "ksar" | "medina" | "roman" | "coast" | "mountain" | "forest" | "island" | "other";
  uncertain: boolean;
  places: PhotoPlace[];
  tours: PhotoTour[];
};

export type PhotoAnswer = ({ ok: true } & PhotoResult) | { ok: false; error: string };

/** Shrinks the picture in the browser before sending (also drops its metadata, GPS position included). */
export async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.85));
}

/** Sends the (shrunk) picture. Network or decoding failures come back as the `type` code, like an unreadable file. */
export async function searchByPhoto(file: File, locale: string): Promise<PhotoAnswer> {
  try {
    const form = new FormData();
    form.set("photo", await shrink(file), "photo.jpg");
    form.set("locale", locale);
    const res = await fetch("/api/ai/photo", { method: "POST", body: form });
    return (await res.json()) as PhotoAnswer;
  } catch {
    return { ok: false, error: "type" };
  }
}
