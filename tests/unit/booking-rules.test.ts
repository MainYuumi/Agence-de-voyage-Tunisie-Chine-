import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canCancelOnline, isBookableStart, MAX_ADVANCE_DAYS } from "@/lib/booking-rules";
import { createBookingSchema, bookingRequestSchema } from "@/lib/validators";
import { CANCELLATION_DAYS, MAX_TRAVELERS, MIN_LEAD_DAYS } from "@/lib/constants";

const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

describe("dates de départ (horloge fixée au 3 décembre 2026, 15 h UTC)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-03T15:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it(`au moins ${MIN_LEAD_DAYS} jours à l'avance`, () => {
    expect(isBookableStart(day("2026-12-16"))).toBe(false); // 13 jours
    expect(isBookableStart(day("2026-12-17"))).toBe(true); // 14 jours
  });

  it(`au plus ${MAX_ADVANCE_DAYS} jours à l'avance`, () => {
    expect(isBookableStart(day("2028-12-02"))).toBe(true); // 730 jours
    expect(isBookableStart(day("2028-12-03"))).toBe(false); // 731 jours
  });

  it("date invalide refusée", () => {
    expect(isBookableStart(new Date("not a date"))).toBe(false);
  });

  it(`annulation en ligne : strictement plus de ${CANCELLATION_DAYS} jours avant le départ`, () => {
    expect(canCancelOnline({ status: "CONFIRMED", startDate: day("2027-01-03") })).toBe(true); // 31 jours
    expect(canCancelOnline({ status: "CONFIRMED", startDate: day("2027-01-02") })).toBe(false); // 30 jours
    expect(canCancelOnline({ status: "PENDING", startDate: day("2027-06-01") })).toBe(true);
    expect(canCancelOnline({ status: "CANCELLED", startDate: day("2027-06-01") })).toBe(false);
  });

  it("le lendemain, le même départ n'est plus annulable", () => {
    const booking = { status: "CONFIRMED", startDate: day("2027-01-03") };
    expect(canCancelOnline(booking)).toBe(true);
    vi.setSystemTime(new Date("2026-12-04T09:00:00Z"));
    expect(canCancelOnline(booking)).toBe(false);
  });
});

describe("demande de réservation (zod)", () => {
  const base = { tour: "sahara-prive-douz", date: "2027-03-10", travelers: "2" };

  it("voyageurs entre 1 et " + MAX_TRAVELERS, () => {
    expect(bookingRequestSchema.safeParse(base).success).toBe(true);
    expect(bookingRequestSchema.safeParse({ ...base, travelers: "0" }).success).toBe(false);
    expect(bookingRequestSchema.safeParse({ ...base, travelers: String(MAX_TRAVELERS + 1) }).success).toBe(false);
  });

  it("date au format AAAA-MM-JJ", () => {
    expect(bookingRequestSchema.safeParse({ ...base, date: "10/03/2027" }).success).toBe(false);
  });

  it("CGV obligatoires pour créer la réservation", () => {
    expect(createBookingSchema.safeParse({ ...base, acceptTerms: false }).success).toBe(false);
    expect(createBookingSchema.safeParse({ ...base, acceptTerms: true }).success).toBe(true);
  });
});
