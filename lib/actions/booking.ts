"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { resolveBooking } from "@/lib/booking";
import { makeReference } from "@/lib/reference";
import { initKonnectPayment, KonnectError } from "@/lib/konnect";
import { KONNECT_LIFESPAN_MINUTES, markBookingPaid, onlineBooking, paymentMode, reconcileKonnectPayment } from "@/lib/payments";
import { SITE_URL } from "@/lib/site";
import { LOCALES, type Locale } from "@/lib/constants";
import { canCancelOnline } from "@/lib/booking-rules";
import { createBookingSchema, paymentSchema, type CreateBookingInput } from "@/lib/validators";

const asLocale = (l: string): Locale => ((LOCALES as readonly string[]).includes(l) ? (l as Locale) : "zh");

/** Creates a PENDING booking with an authoritative server-side price, then goes to payment. */
export async function createBooking(input: CreateBookingInput, locale: string): Promise<{ error: string } | void> {
  const session = await auth();
  if (!session?.user) return { error: "auth" };
  if (!onlineBooking()) return { error: "invalid" };

  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "invalid" };

  const resolved = await resolveBooking(parsed.data);
  if (!resolved) return { error: "invalid" };

  // References are random; retry on the (unlikely) collision.
  let reference = makeReference();
  for (let i = 0; i < 3 && (await prisma.booking.findUnique({ where: { reference }, select: { id: true } })); i++) {
    reference = makeReference();
  }

  await prisma.booking.create({
    data: {
      reference,
      userId: session.user.id,
      tourId: resolved.tour.id,
      startDate: resolved.startDate,
      travelers: resolved.request.travelers,
      status: "PENDING",
      baseEur: resolved.price.baseEur,
      optionsEur: resolved.price.optionsEur,
      totalEur: resolved.price.totalEur,
      baseTnd: resolved.priceTnd.baseTnd,
      optionsTnd: resolved.priceTnd.optionsTnd,
      totalTnd: resolved.priceTnd.totalTnd,
      notes: parsed.data.notes,
      options: {
        // Both breakdowns come from the same choices: same lines, in the same order.
        create: resolved.price.lines.map((l, i) => ({
          code: l.code,
          quantity: l.quantity,
          unitEur: l.unitEur,
          totalEur: l.totalEur,
          unitTnd: resolved.priceTnd.lines[i].unitTnd,
          totalTnd: resolved.priceTnd.lines[i].totalTnd,
        })),
      },
      payment: { create: { amountEur: resolved.price.totalEur, amountTnd: resolved.priceTnd.totalTnd, status: "PENDING" } },
    },
  });

  redirect({ href: `/reservation/${reference}/paiement`, locale: asLocale(locale) });
}

/**
 * Simulated payment, demo mode without Konnect keys only: with Konnect, a booking is confirmed
 * by Konnect's own status (startKonnectPayment, then the webhook), never by the browser.
 */
export async function confirmPayment(input: { reference: string; method: string }, locale: string): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "auth" };
  if (paymentMode() !== "simulated") return { ok: false, error: "invalid" };
  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };

  const booking = await prisma.booking.findFirst({ where: { reference: parsed.data.reference, userId: session.user.id }, select: { id: true, status: true } });
  if (!booking) return { ok: false, error: "notFound" };
  if (booking.status === "CONFIRMED") return { ok: true };
  if (booking.status !== "PENDING") return { ok: false, error: "invalid" };

  const transactionId = `SIM-${parsed.data.method}-${Date.now().toString(36).toUpperCase()}`;
  await markBookingPaid(booking.id, { provider: "SIMULATED", method: parsed.data.method, transactionId }, asLocale(locale));
  revalidatePath("/[locale]/compte", "layout");
  return { ok: true };
}

/**
 * Konnect: returns the payment page to send the client to. The amount is the one stored with the
 * booking (millimes). An unpaid link is reused while it is valid; an expired one is checked with
 * Konnect first (it may have been paid at the last minute), then replaced.
 */
export async function startKonnectPayment(input: { reference: string }, locale: string): Promise<{ ok: true; payUrl?: string; paid?: boolean } | { ok: false; error: string }> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "auth" };
  if (paymentMode() !== "konnect") return { ok: false, error: "invalid" };
  const reference = typeof input.reference === "string" ? input.reference : "";

  const booking = await prisma.booking.findFirst({
    where: { reference, userId: session.user.id },
    include: { payment: true, tour: { select: { titleFr: true } }, user: { select: { name: true, email: true, phone: true } } },
  });
  if (!booking?.payment) return { ok: false, error: "notFound" };
  if (booking.status === "CONFIRMED") return { ok: true, paid: true };
  if (booking.status !== "PENDING") return { ok: false, error: "invalid" };

  const { payment } = booking;
  if (payment.provider === "KONNECT" && payment.providerRef) {
    if (payment.payUrl && payment.providerExpiresAt && payment.providerExpiresAt.getTime() > Date.now() + 60_000) return { ok: true, payUrl: payment.payUrl };
    const previous = await reconcileKonnectPayment(payment.providerRef, asLocale(locale));
    if (previous.state === "paid") return { ok: true, paid: true };
    if (previous.state !== "pending") return { ok: false, error: "unavailable" };
  }

  const [firstName, ...rest] = booking.user.name.trim().split(/\s+/);
  try {
    const link = await initKonnectPayment({
      amount: payment.amountTnd,
      orderId: booking.reference,
      description: `Jasmin Secret ${booking.reference} · ${booking.tour.titleFr}`.slice(0, 120),
      firstName: firstName || booking.user.name,
      lastName: rest.join(" ") || firstName || booking.user.name,
      email: booking.user.email,
      phoneNumber: booking.user.phone?.replace(/[^\d+]/g, "") || undefined,
      webhook: `${SITE_URL}/api/konnect/webhook/${asLocale(locale)}`,
      lifespanMinutes: KONNECT_LIFESPAN_MINUTES,
    });
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        provider: "KONNECT",
        providerRef: link.paymentRef,
        payUrl: link.payUrl,
        providerExpiresAt: new Date(Date.now() + KONNECT_LIFESPAN_MINUTES * 60_000),
      },
    });
    return { ok: true, payUrl: link.payUrl };
  } catch (err) {
    console.error(JSON.stringify({ event: "konnect.init.error", reference: booking.reference, message: err instanceof KonnectError ? err.message : String(err) }));
    return { ok: false, error: "unavailable" };
  }
}

/** Client-side cancellation, allowed strictly more than CANCELLATION_DAYS before departure. */
export async function cancelBooking(input: { reference: string }): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "auth" };
  const ref = typeof input.reference === "string" ? input.reference : "";

  const booking = await prisma.booking.findFirst({ where: { reference: ref, userId: session.user.id } });
  if (!booking || booking.status === "CANCELLED") return { ok: false, error: "invalid" };
  if (!canCancelOnline(booking)) return { ok: false, error: "tooLate" };

  await prisma.$transaction([
    prisma.booking.update({ where: { id: booking.id }, data: { status: "CANCELLED" } }),
    prisma.payment.updateMany({
      where: { bookingId: booking.id },
      data: { status: booking.status === "CONFIRMED" ? "REFUNDED" : "FAILED" },
    }),
  ]);
  revalidatePath("/[locale]/compte", "layout");
  return { ok: true };
}
