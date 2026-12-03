import { PHOTOS, PHOTO_KEYS, type Photo, type PhotoKey } from "@/lib/images";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Library photos whose place (any language), key or credit contains every word typed. */
export function searchPhotos(query: string): { key: PhotoKey; photo: Photo }[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  return PHOTO_KEYS.filter((key) => {
    const p: Photo = PHOTOS[key];
    const hay = norm(`${key} ${p.place.zh} ${p.place.fr} ${p.place.en} ${p.credit}`);
    return words.every((w) => hay.includes(w));
  }).map((key) => ({ key, photo: PHOTOS[key] }));
}
