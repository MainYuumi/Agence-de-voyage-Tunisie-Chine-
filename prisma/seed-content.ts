import type { Prisma, PrismaClient } from "@prisma/client";
import { PHOTOS } from "../lib/images";
import { eurToMillimes } from "../lib/pricing";
import { ARTICLES, EXPERIENCES } from "./seed-data/content";
import { TOURS as TOURS_SUD } from "./seed-data/tours";
import { TOURS_NORD_SAHEL } from "./seed-data/tours-nord-sahel";

/**
 * Site contents (circuits, experiences, articles), shared by the demo and production seeds.
 * Matched by slug and never deletes anything else: accounts, bookings and messages are left alone.
 * Existing items are kept as they are (they may have been edited in the admin) unless
 * `overwrite` is set.
 */

/**
 * Display order (sortOrder): one featured circuit per region first (North,
 * Sahel, South), then the grand tour across the three, then the rest.
 */
const ORDER = [
  "kroumirie-forets-et-neige",
  "sahel-ribats-et-rivages",
  "ksour-et-etoiles-du-sud",
  "les-trois-tunisie",
  "tunisie-romaine-du-nord",
  "oasis-de-montagne",
  "sahara-prive-douz",
  "tunisie-romaine-et-kairouan",
  "grand-sud-absolu",
  "djerba-secrete",
];
const TOURS = [...TOURS_NORD_SAHEL, ...TOURS_SUD].sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));
if (TOURS.some((t) => !ORDER.includes(t.slug))) throw new Error("Every tour needs a place in ORDER");

const DAY = 86_400_000;
const today = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));
export const daysFromNow = (n: number) => new Date(today.getTime() + n * DAY);

type Tour = (typeof TOURS)[number];
export type SeedOptions = { overwrite?: boolean };
export type ContentCounts = { created: number; updated: number; kept: number };

function tourFields(t: Tour, sortOrder: number) {
  return {
    slug: t.slug,
    titleZh: t.title.zh,
    titleFr: t.title.fr,
    titleEn: t.title.en,
    subtitleZh: t.subtitle.zh,
    subtitleFr: t.subtitle.fr,
    subtitleEn: t.subtitle.en,
    descriptionZh: t.description.zh,
    descriptionFr: t.description.fr,
    descriptionEn: t.description.en,
    includedZh: t.included.zh,
    includedFr: t.included.fr,
    includedEn: t.included.en,
    excludedZh: t.excluded.zh,
    excludedFr: t.excluded.fr,
    excludedEn: t.excluded.en,
    accommodationsZh: t.accommodations.zh,
    accommodationsFr: t.accommodations.fr,
    accommodationsEn: t.accommodations.en,
    whyLoveZh: t.whyLove.zh,
    whyLoveFr: t.whyLove.fr,
    whyLoveEn: t.whyLove.en,
    region: t.region,
    theme: t.theme,
    durationDays: t.durationDays,
    priceEur: t.priceEur,
    singleSupplementEur: t.singleSupplementEur,
    // Dinar prices (millimes) at the fixed rate; the admin can change them afterwards.
    priceTnd: eurToMillimes(t.priceEur),
    singleSupplementTnd: eurToMillimes(t.singleSupplementEur),
    heroImage: t.hero,
    heroAlt: PHOTOS[t.hero].alt.fr,
    published: true,
    featured: t.featured,
    sortOrder,
  };
}

function tourChildren(t: Tour) {
  const days: Prisma.TourDayCreateWithoutTourInput[] = t.days.map((d, n) => ({
    dayNumber: n + 1,
    titleZh: d.title.zh,
    titleFr: d.title.fr,
    titleEn: d.title.en,
    descriptionZh: d.text.zh,
    descriptionFr: d.text.fr,
    descriptionEn: d.text.en,
    place: d.place,
    lat: d.lat,
    lng: d.lng,
  }));
  const images: Prisma.TourImageCreateWithoutTourInput[] = t.gallery.map((key, n) => {
    const p = PHOTOS[key];
    return { url: p.src, altZh: p.alt.zh, altFr: p.alt.fr, altEn: p.alt.en, credit: p.credit, width: p.width, height: p.height, sortOrder: n };
  });
  return { days, images };
}

export async function seedTours(prisma: PrismaClient, { overwrite = false }: SeedOptions = {}) {
  const counts: ContentCounts = { created: 0, updated: 0, kept: 0 };
  for (const [i, t] of TOURS.entries()) {
    if (t.days.length !== t.durationDays) throw new Error(`Tour ${t.slug}: ${t.days.length} days for durationDays=${t.durationDays}`);
    const existing = await prisma.tour.findUnique({ where: { slug: t.slug }, select: { id: true } });
    const { days, images } = tourChildren(t);
    if (!existing) {
      await prisma.tour.create({ data: { ...tourFields(t, i), days: { create: days }, images: { create: images } } });
      counts.created++;
    } else if (overwrite) {
      // Days and images belong to the tour only (no booking points at them): replaced as a whole.
      await prisma.$transaction([
        prisma.tourDay.deleteMany({ where: { tourId: existing.id } }),
        prisma.tourImage.deleteMany({ where: { tourId: existing.id } }),
        prisma.tour.update({ where: { id: existing.id }, data: { ...tourFields(t, i), days: { create: days }, images: { create: images } } }),
      ]);
      counts.updated++;
    } else counts.kept++;
  }
  return counts;
}

export async function seedExperiences(prisma: PrismaClient, { overwrite = false }: SeedOptions = {}) {
  const counts: ContentCounts = { created: 0, updated: 0, kept: 0 };
  for (const [i, e] of EXPERIENCES.entries()) {
    const data = {
      slug: e.slug,
      titleZh: e.title.zh,
      titleFr: e.title.fr,
      titleEn: e.title.en,
      descriptionZh: e.description.zh,
      descriptionFr: e.description.fr,
      descriptionEn: e.description.en,
      placeZh: e.place.zh,
      placeFr: e.place.fr,
      placeEn: e.place.en,
      durationHours: e.durationHours,
      priceEur: e.priceEur,
      image: e.image,
      imageCredit: PHOTOS[e.image].credit,
      region: e.region,
      sortOrder: i,
    };
    const existing = await prisma.experience.findUnique({ where: { slug: e.slug }, select: { id: true } });
    if (!existing) {
      await prisma.experience.create({ data });
      counts.created++;
    } else if (overwrite) {
      await prisma.experience.update({ where: { id: existing.id }, data });
      counts.updated++;
    } else counts.kept++;
  }
  return counts;
}

export async function seedArticles(prisma: PrismaClient, { overwrite = false }: SeedOptions = {}) {
  const counts: ContentCounts = { created: 0, updated: 0, kept: 0 };
  for (const a of ARTICLES) {
    const data = {
      slug: a.slug,
      titleZh: a.title.zh,
      titleFr: a.title.fr,
      titleEn: a.title.en,
      excerptZh: a.excerpt.zh,
      excerptFr: a.excerpt.fr,
      excerptEn: a.excerpt.en,
      bodyZh: a.body.zh,
      bodyFr: a.body.fr,
      bodyEn: a.body.en,
      coverImage: a.cover,
      coverCredit: PHOTOS[a.cover].credit,
      author: a.author,
    };
    const existing = await prisma.article.findUnique({ where: { slug: a.slug }, select: { id: true } });
    if (!existing) {
      await prisma.article.create({ data: { ...data, publishedAt: daysFromNow(-a.daysAgo) } });
      counts.created++;
    } else if (overwrite) {
      // The publication date stays: it is part of the journal's history.
      await prisma.article.update({ where: { id: existing.id }, data });
      counts.updated++;
    } else counts.kept++;
  }
  return counts;
}

export async function seedAllContent(prisma: PrismaClient, options: SeedOptions = {}) {
  const tours = await seedTours(prisma, options);
  const experiences = await seedExperiences(prisma, options);
  const articles = await seedArticles(prisma, options);
  const line = (label: string, c: ContentCounts) => `${label} ${c.created} créés, ${c.updated} mis à jour, ${c.kept} conservés`;
  console.log([line("Circuits :", tours), line("Expériences :", experiences), line("Articles :", articles)].join("\n"));
}
