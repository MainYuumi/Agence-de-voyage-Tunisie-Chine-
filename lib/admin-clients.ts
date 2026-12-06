import "server-only";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./prisma";

/** Clients (accounts with the CLIENT role) for /admin/utilisateurs: filters, sort, pages, key figures, CSV. */
export const PAGE_SIZE = 20;
const LANGS = ["zh", "fr", "en"] as const;
const SORTS = ["recent", "old", "name", "bookings"] as const;

export const clientFiltersSchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
  lang: z.enum(LANGS).optional().catch(undefined),
  since: z.enum(["30", "90", "365"]).optional().catch(undefined),
  bookings: z.enum(["with", "without"]).optional().catch(undefined),
  sort: z.enum(SORTS).catch("recent"),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  client: z.string().max(40).optional().catch(undefined),
});
export type ClientFilters = z.infer<typeof clientFiltersSchema>;

export function parseClientFilters(raw: Record<string, string | string[] | undefined>): ClientFilters {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
  return clientFiltersSchema.parse({ q: first(raw.q), lang: first(raw.lang), since: first(raw.since), bookings: first(raw.bookings), sort: first(raw.sort), page: first(raw.page), client: first(raw.client) });
}

export function clientWhere(f: ClientFilters, now = new Date()): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = { role: "CLIENT" };
  if (f.lang) where.preferredLocale = f.lang;
  if (f.since) where.createdAt = { gte: new Date(now.getTime() - Number(f.since) * 86_400_000) };
  if (f.bookings === "with") where.bookings = { some: {} };
  if (f.bookings === "without") where.bookings = { none: {} };
  if (f.q) {
    const q = { contains: f.q, mode: "insensitive" as const };
    where.OR = [{ name: q }, { email: q }];
  }
  return where;
}

const ORDER: Record<(typeof SORTS)[number], Prisma.UserOrderByWithRelationInput[]> = {
  recent: [{ createdAt: "desc" }],
  old: [{ createdAt: "asc" }],
  name: [{ name: "asc" }, { createdAt: "desc" }],
  bookings: [{ bookings: { _count: "desc" } }, { createdAt: "desc" }],
};

export async function findClients(f: ClientFilters, opts: { all?: boolean } = {}) {
  const where = clientWhere(f);
  const [total, rows] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: ORDER[f.sort],
      skip: opts.all ? undefined : (f.page - 1) * PAGE_SIZE,
      take: opts.all ? undefined : PAGE_SIZE,
      include: { _count: { select: { bookings: true, customRequests: true } } },
    }),
  ]);
  return { total, rows, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** The four figures at the top: total, new this month, with a booking, split by language. */
export async function clientStats(now = new Date()) {
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const [total, thisMonth, withBooking, byLang] = await Promise.all([
    prisma.user.count({ where: { role: "CLIENT" } }),
    prisma.user.count({ where: { role: "CLIENT", createdAt: { gte: monthStart } } }),
    prisma.user.count({ where: { role: "CLIENT", bookings: { some: {} } } }),
    prisma.user.groupBy({ by: ["preferredLocale"], where: { role: "CLIENT" }, _count: { _all: true } }),
  ]);
  const langs = { zh: 0, fr: 0, en: 0 };
  for (const g of byLang) if (g.preferredLocale in langs) langs[g.preferredLocale as keyof typeof langs] = g._count._all;
  return { total, thisMonth, withBooking, langs };
}

/** Everything the side panel shows about one client. */
export async function clientDetail(id: string) {
  const user = await prisma.user.findFirst({
    where: { id, role: "CLIENT" },
    include: {
      bookings: { include: { tour: { select: { titleFr: true, slug: true } } }, orderBy: { createdAt: "desc" } },
      customRequests: { orderBy: { createdAt: "desc" }, select: { id: true, status: true, createdAt: true, message: true } },
    },
  });
  if (!user) return null;
  const messages = await prisma.contactMessage.findMany({ where: { email: user.email }, orderBy: { createdAt: "desc" }, select: { id: true, status: true, subject: true, createdAt: true } });
  return { user, messages };
}
