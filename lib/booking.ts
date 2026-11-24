import "server-only";
import { prisma } from "./prisma";
import { computePrice, type PriceBreakdown } from "./pricing";
import { MIN_LEAD_DAYS } from "./constants";
import { addDays, todayUtc } from "./format";
import type { BookingRequest } from "./validators";

export type ResolvedBooking = {
  tour: NonNullable<Awaited<ReturnType<typeof findTour>>>;
  startDate: Date;
  endDate: Date;
  request: BookingRequest;
  price: PriceBreakdown;
};

function findTour(slug: string) {
  return prisma.tour.findFirst({ where: { slug, published: true } });
}

/**
 * Validates a booking request against the database and computes the
 * authoritative price. Returns null when the tour or the date is not bookable.
 */
export async function resolveBooking(request: BookingRequest): Promise<ResolvedBooking | null> {
  const tour = await findTour(request.tour);
  if (!tour) return null;

  const startDate = new Date(`${request.date}T00:00:00.000Z`);
  if (Number.isNaN(startDate.getTime())) return null;
  if (startDate < addDays(todayUtc(), MIN_LEAD_DAYS)) return null;
  if (startDate > addDays(todayUtc(), 730)) return null;

  const singles = Math.min(request.singles ?? 0, request.travelers);
  const price = computePrice({
    priceEur: tour.priceEur,
    singleSupplementEur: tour.singleSupplementEur,
    durationDays: tour.durationDays,
    travelers: request.travelers,
    mandarinGuide: request.guide,
    singleRooms: singles,
    airportTransfer: request.transfer,
    chineseCuisine: request.cuisine,
  });

  return {
    tour,
    startDate,
    endDate: addDays(startDate, tour.durationDays - 1),
    request: { ...request, singles },
    price,
  };
}
