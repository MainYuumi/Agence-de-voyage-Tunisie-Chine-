import "server-only";
import { prisma } from "./prisma";
import { PHOTOS, photoSrc, type Photo } from "./images";
import { ACCOUNT_BANNER, LAUNCHER_PHOTO, POSTCARD_PHOTOS } from "./composer-postcards";

export type PhotoOwner = { owner: string; label: string };

/**
 * Which element already shows each photo (by resolved src). A photo belongs to
 * one circuit, experience or article only (see CLAUDE.md), so the picker greys
 * out the others. `owner` is "<kind>:<id>" so an element can still reselect its own.
 */
export async function getPhotoUsage(): Promise<Record<string, PhotoOwner>> {
  const [tours, experiences, articles] = await Promise.all([
    prisma.tour.findMany({ select: { id: true, titleFr: true, heroImage: true, images: { select: { url: true } } } }),
    prisma.experience.findMany({ select: { id: true, titleFr: true, image: true } }),
    prisma.article.findMany({ select: { id: true, titleFr: true, coverImage: true } }),
  ]);
  const usage: Record<string, PhotoOwner> = {};
  const add = (ref: string, owner: string, label: string) => {
    if (ref) usage[photoSrc(ref)] ??= { owner, label };
  };
  for (const t of tours) {
    add(t.heroImage, `tour:${t.id}`, `Circuit « ${t.titleFr} »`);
    for (const img of t.images) add(img.url, `tour:${t.id}`, `Circuit « ${t.titleFr} »`);
  }
  for (const e of experiences) add(e.image, `experience:${e.id}`, `Expérience « ${e.titleFr} »`);
  for (const a of articles) add(a.coverImage, `article:${a.id}`, `Article « ${a.titleFr} »`);
  // The three postcards of the composer page (fixed in code): reserved so no circuit or article picks them.
  for (const p of POSTCARD_PHOTOS) add(p.src, "page:composer", "Page « Composeur » (cartes postales)");
  add(LAUNCHER_PHOTO.src, "page:launcher", "Bouton flottant « Composer mon voyage »");
  add(ACCOUNT_BANNER.src, "page:account", "Page « Espace client » (bannière)");
  return usage;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** True when the photo's place and the day's place name the same town (accents and case ignored; « Tozeur » matches « Tozeur · Chebika »). */
export function placeMatches(photo: Pick<Photo, "place">, dayPlace: string): boolean {
  const day = norm(dayPlace);
  if (!day) return false;
  return Object.values(photo.place).some((p) => {
    const n = norm(p);
    return n.length >= 2 && (day === n || day.includes(n) || (n.length >= 5 && n.includes(day)));
  });
}

/**
 * A photo for some days of a tour, never one already shown elsewhere on the site (a photo belongs to one element only).
 * Candidates: library photos of the day's place that no circuit, experience, article or page uses. They are handed out once,
 * across all published tours in catalogue order, so two circuits never pick the same one. Days without a free photo get none.
 * Returns day id → photo reference (library key).
 */
export async function getDayPhotos(tourSlug: string): Promise<Record<string, string>> {
  const [usage, tours] = await Promise.all([
    getPhotoUsage(),
    prisma.tour.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { slug: "asc" }],
      select: { slug: true, days: { orderBy: { dayNumber: "asc" }, select: { id: true, place: true } } },
    }),
  ]);
  const taken = new Set(Object.keys(usage));
  const mine: Record<string, string> = {};
  for (const tour of tours) {
    for (const day of tour.days) {
      const hit = (Object.entries(PHOTOS) as [string, Photo][]).find(([, p]) => !taken.has(photoSrc(p.src)) && placeMatches(p, day.place));
      if (!hit) continue;
      taken.add(photoSrc(hit[1].src));
      if (tour.slug === tourSlug) mine[day.id] = hit[0];
    }
  }
  return mine;
}

/** Names offered in the author list: administrators plus authors already used in the journal. */
export async function getAuthorNames(): Promise<string[]> {
  const [admins, authors] = await Promise.all([
    prisma.user.findMany({ where: { role: "ADMIN" }, select: { name: true } }),
    prisma.article.findMany({ distinct: ["author"], select: { author: true } }),
  ]);
  return [...new Set([...admins.map((a) => a.name), ...authors.map((a) => a.author)].map((n) => n?.trim()).filter((n): n is string => Boolean(n)))].sort((a, b) =>
    a.localeCompare(b, "fr"),
  );
}
