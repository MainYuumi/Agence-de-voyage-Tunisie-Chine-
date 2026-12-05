import "server-only";
import { after } from "next/server";
import { prisma } from "./prisma";
import { konnectSettings } from "./env";
import { DEMO_MODE } from "./site";
import { getKonnectPayment, KonnectError } from "./konnect";
import { notifyBookingConfirmed } from "./notifications";
import { LOCALES, type Locale, type PaymentMethod } from "./constants";

/**
 * How bookings are paid:
 * - "konnect": KONNECT_API_KEY and KONNECT_WALLET_ID are set (sandbox or production);
 * - "simulated": no keys, demo mode only (WeChat Pay, Alipay, UnionPay, card: nothing is charged);
 * - "unavailable": neither. The build passes: online booking and payment are closed and the tour page offers
 *   a quote request instead (`onlineBooking()`). Adding the keys and redeploying reopens them.
 */
export type PaymentMode = "konnect" | "simulated" | "unavailable";

export function paymentMode(): PaymentMode {
  if (konnectSettings()) return "konnect";
  return DEMO_MODE ? "simulated" : "unavailable";
}

/** Online booking and payment are open (Konnect keys present, or the stand-in checkout in test mode). */
export function onlineBooking(): boolean {
  return paymentMode() !== "unavailable";
}

/** Payment links stay valid this long; an unpaid link is reused until then. */
export const KONNECT_LIFESPAN_MINUTES = 30;

const asLocale = (l: string | null | undefined): Locale => ((LOCALES as readonly string[]).includes(l ?? "") ? (l as Locale) : "zh");

function log(event: string, data: Record<string, unknown>) {
  console[event.endsWith("error") || event.includes("mismatch") || event.includes("cancelled") ? "error" : "log"](JSON.stringify({ event, ...data }));
}

/**
 * PENDING → CONFIRMED, once: the conditional update lets only one caller through (webhook
 * delivered twice, webhook and return page at the same time). The emails go to that caller only.
 */
export async function markBookingPaid(
  bookingId: string,
  payment: { provider: "SIMULATED" | "KONNECT"; method?: PaymentMethod | null; transactionId: string },
  locale: string,
): Promise<boolean> {
  const confirmed = await prisma.$transaction(async (tx) => {
    const claimed = await tx.booking.updateMany({ where: { id: bookingId, status: "PENDING" }, data: { status: "CONFIRMED" } });
    if (claimed.count === 0) return false;
    await tx.payment.update({
      where: { bookingId },
      data: { provider: payment.provider, method: payment.method ?? null, status: "SUCCEEDED", transactionId: payment.transactionId, paidAt: new Date() },
    });
    return true;
  });
  // Agency notification + confirmation to the client, after the response (a failure is only logged).
  if (confirmed) after(() => notifyBookingConfirmed(bookingId, asLocale(locale)));
  return confirmed;
}

export type ReconcileResult =
  | { state: "unknown" }
  | { state: "paid" | "pending" | "error" | "mismatch" | "cancelled"; reference: string; locale: Locale };

/**
 * Asks Konnect for the status of a payment link we created, then confirms the booking if, and only
 * if, Konnect says "completed" for the expected amount, currency and order. Called by the webhook
 * and by the return page (never on the strength of the return URL alone). Idempotent.
 * `locale`: the page the client paid from (emails, return page); otherwise the account's language.
 */
export async function reconcileKonnectPayment(paymentRef: string, locale?: Locale): Promise<ReconcileResult> {
  // Only references we issued: a forged webhook with a random reference costs no call to Konnect.
  const payment = await prisma.payment.findUnique({
    where: { providerRef: paymentRef },
    include: { booking: { select: { id: true, reference: true, status: true, user: { select: { preferredLocale: true } } } } },
  });
  if (!payment || payment.provider !== "KONNECT") return { state: "unknown" };
  const { booking } = payment;
  const base = { reference: booking.reference, locale: locale ?? asLocale(booking.user.preferredLocale) };
  if (booking.status === "CONFIRMED" && payment.status === "SUCCEEDED") return { state: "paid", ...base };

  let remote;
  try {
    remote = await getKonnectPayment(paymentRef);
  } catch (err) {
    log("konnect.error", { reference: booking.reference, paymentRef, message: err instanceof KonnectError ? err.message : String(err) });
    return { state: "error", ...base };
  }
  if (remote.status !== "completed") return { state: "pending", ...base };

  if (remote.token !== "TND" || remote.amount !== payment.amountTnd || (remote.orderId && remote.orderId !== booking.reference)) {
    log("konnect.mismatch", { reference: booking.reference, paymentRef, expected: payment.amountTnd, amount: remote.amount, token: remote.token, orderId: remote.orderId });
    return { state: "mismatch", ...base };
  }

  if (booking.status === "CANCELLED") {
    // Paid after an online cancellation: the agency refunds it from the Konnect dashboard.
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "SUCCEEDED", transactionId: paymentRef, paidAt: payment.paidAt ?? new Date() } });
    log("konnect.paid_after_cancelled", { reference: booking.reference, paymentRef });
    return { state: "cancelled", ...base };
  }

  const confirmed = await markBookingPaid(booking.id, { provider: "KONNECT", transactionId: paymentRef }, base.locale);
  if (confirmed) log("konnect.confirmed", { reference: booking.reference, paymentRef });
  return { state: "paid", ...base };
}
