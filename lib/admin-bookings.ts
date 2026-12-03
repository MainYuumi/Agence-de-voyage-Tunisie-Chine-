import "server-only";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { BOOKING_STATUSES } from "./constants";
import { prisma } from "./prisma";

export const bookingFiltersSchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional().catch(undefined),
  tour: z.string().max(40).optional().catch(undefined),
  q: z.string().trim().max(80).optional().catch(undefined),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().catch(undefined),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().catch(undefined),
});
export type BookingFilters = z.infer<typeof bookingFiltersSchema>;

export function parseBookingFilters(raw: Record<string, string | string[] | undefined>): BookingFilters {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
  return bookingFiltersSchema.parse({ status: first(raw.status), tour: first(raw.tour), q: first(raw.q), from: first(raw.from), to: first(raw.to) });
}

export function findBookings(f: BookingFilters) {
  const where: Prisma.BookingWhereInput = {};
  if (f.status) where.status = f.status;
  if (f.tour) where.tourId = f.tour;
  if (f.from || f.to) {
    where.startDate = {
      gte: f.from ? new Date(`${f.from}T00:00:00Z`) : undefined,
      lte: f.to ? new Date(`${f.to}T23:59:59Z`) : undefined,
    };
  }
  if (f.q) {
    // PostgreSQL compares case-sensitively by default (SQLite did not).
    const q = { contains: f.q, mode: "insensitive" as const };
    where.OR = [{ reference: q }, { user: { name: q } }, { user: { email: q } }];
  }
  return prisma.booking.findMany({
    where,
    include: { tour: true, user: true, payment: true, options: true },
    orderBy: { createdAt: "desc" },
  });
}
