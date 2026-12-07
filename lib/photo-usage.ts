import "server-only";
import { prisma } from "./prisma";
import { photoSrc } from "./images";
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
