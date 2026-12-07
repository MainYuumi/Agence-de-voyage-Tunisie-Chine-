import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";

/** Columns a tour card needs (the long texts stay in the database). */
const TOUR_CARD = {
  id: true,
  slug: true,
  region: true,
  theme: true,
  seasons: true,
  durationDays: true,
  priceEur: true,
  featured: true,
  sortOrder: true,
  heroImage: true,
  titleZh: true,
  titleFr: true,
  titleEn: true,
  subtitleZh: true,
  subtitleFr: true,
  subtitleEn: true,
} as const;

const FIRST_IMAGES = { orderBy: { sortOrder: "asc" }, select: { url: true } } as const;

export function getFeaturedTours() {
  return prisma.tour.findMany({
    where: { published: true, featured: true },
    orderBy: { sortOrder: "asc" },
    select: { ...TOUR_CARD, images: FIRST_IMAGES },
    take: 3,
  });
}

/** Every published tour, for the catalogue (filtering and sorting happen in the browser). */
export function getCatalogueTours() {
  return prisma.tour.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }], select: TOUR_CARD });
}

/** Published tours with their stages' coordinates and titles: which circuits go through each place of the map. */
export function getMapTours() {
  return prisma.tour.findMany({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    select: { slug: true, titleZh: true, titleFr: true, titleEn: true, durationDays: true, days: { select: { lat: true, lng: true } } },
  });
}

export async function getPublishedTourSlugs() {
  return (await prisma.tour.findMany({ where: { published: true }, select: { slug: true } })).map((t) => t.slug);
}

export async function getPublishedArticleSlugs() {
  return (await prisma.article.findMany({ where: { published: true }, select: { slug: true } })).map((a) => a.slug);
}

/** Cached per request: generateMetadata and the page share one query. */
export const getTourBySlug = cache((slug: string) =>
  prisma.tour.findFirst({
    where: { slug, published: true },
    include: {
      days: { orderBy: { dayNumber: "asc" }, include: { lodging: true } },
      images: { orderBy: { sortOrder: "asc" } },
    },
  }),
);

/**
 * Two other journeys to suggest under a tour: same region first (the grand tour
 * counts as every region), then the ones that follow it in the catalogue. Each
 * tour page therefore suggests different journeys, instead of the same two everywhere.
 */
export async function getOtherTours(current: { id: string; region: string; sortOrder: number }) {
  const all = await prisma.tour.findMany({
    where: { published: true, id: { not: current.id } },
    orderBy: { sortOrder: "asc" },
    select: { ...TOUR_CARD, images: FIRST_IMAGES },
  });
  const near = (r: string) => r === current.region || r === "TROIS" || current.region === "TROIS";
  const after = (o: number) => (o - current.sortOrder + all.length + 1) % (all.length + 1);
  return all.sort((a, b) => Number(near(b.region)) - Number(near(a.region)) || after(a.sortOrder) - after(b.sortOrder)).slice(0, 2);
}

export function getExperiences(region?: string) {
  return prisma.experience.findMany({ where: { published: true, ...(region ? { region } : {}) }, orderBy: { sortOrder: "asc" } });
}

/** The journal list shows titles, excerpts and covers: the articles' bodies are not loaded. */
export function getArticles() {
  return prisma.article.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    select: {
      id: true,
      slug: true,
      author: true,
      publishedAt: true,
      coverImage: true,
      titleZh: true,
      titleFr: true,
      titleEn: true,
      excerptZh: true,
      excerptFr: true,
      excerptEn: true,
    },
  });
}

export const getArticleBySlug = cache((slug: string) => prisma.article.findFirst({ where: { slug, published: true } }));

/** Published circuits (the figure quoted by the composer panel). */
export const getPublishedTourCount = cache(() => prisma.tour.count({ where: { published: true } }));
