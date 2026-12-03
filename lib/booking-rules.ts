import { CANCELLATION_DAYS, MIN_LEAD_DAYS } from "./constants";
import { addDays, daysUntil, todayUtc } from "./format";

/**
 * Booking rules, without database access (shared by the server, the account page and the unit tests).
 * Dates are compared at 00:00 UTC: a departure is a day, not a moment.
 */

/** Furthest departure that can be booked online. */
export const MAX_ADVANCE_DAYS = 730;

/** Departure at least MIN_LEAD_DAYS (14) and at most two years after today. */
export function isBookableStart(start: Date, today: Date = todayUtc()): boolean {
  if (Number.isNaN(start.getTime())) return false;
  return start >= addDays(today, MIN_LEAD_DAYS) && start <= addDays(today, MAX_ADVANCE_DAYS);
}

/** Online cancellation: not cancelled yet, and strictly more than CANCELLATION_DAYS (30) before departure. */
export function canCancelOnline(booking: { status: string; startDate: Date }): boolean {
  return booking.status !== "CANCELLED" && daysUntil(booking.startDate) > CANCELLATION_DAYS;
}
