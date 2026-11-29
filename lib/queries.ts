import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export type TourFilters = {
  region?: string;
  theme?: string;
  duration?: string; // short | medium | long
  budget?: string; // low | mid | high
  sort?: string; // featured | price-asc | price-desc | duration
};

export function getFeaturedTours() {
  return prisma.tour.findMany({
    where: { published: true, featured: true },
    orderBy: { sortOrder: "asc" },
    include: { images: { orderBy: { sortOrder: "asc" }, select: { url: true } } },
    take: 3,
  });
}

export function getTours(filters: TourFilters) {
  const where: Prisma.TourWhereInput = { published: true };
  // A region also lists the grand tour that crosses all three.
  if (filters.region) where.region = { in: [filters.region, "TROIS"] };
  if (filters.theme) where.theme = filters.theme;
  if (filters.duration === "short") where.durationDays = { lte: 6 };
  if (filters.duration === "medium") where.durationDays = { gte: 7, lte: 8 };
  if (filters.duration === "long") where.durationDays = { gte: 9 };
  if (filters.budget === "low") where.priceEur = { lt: 3500 };
  if (filters.budget === "mid") where.priceEur = { gte: 3500, lte: 6000 };
  if (filters.budget === "high") where.priceEur = { gt: 6000 };

  const orderBy: Prisma.TourOrderByWithRelationInput[] =
    filters.sort === "price-asc"
      ? [{ priceEur: "asc" }]
      : filters.sort === "price-desc"
        ? [{ priceEur: "desc" }]
        : filters.sort === "duration"
          ? [{ durationDays: "asc" }]
          : [{ featured: "desc" }, { sortOrder: "asc" }];

  return prisma.tour.findMany({ where, orderBy });
}

/** Cached per request: generateMetadata and the page share one query. */
export const getTourBySlug = cache((slug: string) =>
  prisma.tour.findFirst({
    where: { slug, published: true },
    include: {
      days: { orderBy: { dayNumber: "asc" } },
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
    include: { images: { orderBy: { sortOrder: "asc" }, select: { url: true } } },
  });
  const near = (r: string) => r === current.region || r === "TROIS" || current.region === "TROIS";
  const after = (o: number) => (o - current.sortOrder + all.length + 1) % (all.length + 1);
  return all.sort((a, b) => Number(near(b.region)) - Number(near(a.region)) || after(a.sortOrder) - after(b.sortOrder)).slice(0, 2);
}

export function getTestimonials() {
  return prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" }, include: { tour: true }, take: 3 });
}

export function getExperiences(region?: string) {
  return prisma.experience.findMany({ where: { published: true, ...(region ? { region } : {}) }, orderBy: { sortOrder: "asc" } });
}

export function getArticles() {
  return prisma.article.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
}

export const getArticleBySlug = cache((slug: string) => prisma.article.findFirst({ where: { slug, published: true } }));

export async function isInWishlist(userId: string | undefined, tourId: string) {
  if (!userId) return false;
  const row = await prisma.wishlist.findUnique({ where: { userId_tourId: { userId, tourId } } });
  return Boolean(row);
}
