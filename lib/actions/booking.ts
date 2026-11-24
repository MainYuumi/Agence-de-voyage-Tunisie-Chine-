"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { resolveBooking } from "@/lib/booking";
import { makeReference } from "@/lib/reference";
import { sendMail } from "@/lib/mail";
import { bookingConfirmationEmail } from "@/lib/emails";
import { tr } from "@/lib/localized";
import { CANCELLATION_DAYS, LOCALES, type Locale } from "@/lib/constants";
import { daysUntil } from "@/lib/format";
import { createBookingSchema, paymentSchema, type CreateBookingInput } from "@/lib/validators";

const asLocale = (l: string): Locale => ((LOCALES as readonly string[]).includes(l) ? (l as Locale) : "zh");

/** Creates a PENDING booking with an authoritative server-side price, then goes to payment. */
export async function createBooking(input: CreateBookingInput, locale: string): Promise<{ error: string } | void> {
  const session = await auth();
  if (!session?.user) return { error: "auth" };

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
      notes: parsed.data.notes,
      options: {
        create: resolved.price.lines.map((l) => ({ code: l.code, quantity: l.quantity, unitEur: l.unitEur, totalEur: l.totalEur })),
      },
      payment: { create: { amountEur: resolved.price.totalEur, status: "PENDING" } },
    },
  });

  redirect({ href: `/reservation/${reference}/paiement`, locale: asLocale(locale) });
}

/**
 * Simulated payment. Marks the payment SUCCEEDED and the booking CONFIRMED,
 * then sends the confirmation email (Ethereal preview link in the console).
 */
export async function confirmPayment(input: { reference: string; method: string }, locale: string): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "auth" };
  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };

  const booking = await prisma.booking.findFirst({
    where: { reference: parsed.data.reference, userId: session.user.id },
    include: { tour: true, user: true, payment: true },
  });
  if (!booking) return { ok: false, error: "notFound" };
  if (booking.status === "CONFIRMED") return { ok: true };
  if (booking.status !== "PENDING") return { ok: false, error: "invalid" };

  const transactionId = `SIM-${parsed.data.method}-${Date.now().toString(36).toUpperCase()}`;
  await prisma.$transaction([
    prisma.payment.upsert({
      where: { bookingId: booking.id },
      create: {
        bookingId: booking.id,
        amountEur: booking.totalEur,
        method: parsed.data.method,
        status: "SUCCEEDED",
        transactionId,
        paidAt: new Date(),
      },
      update: { method: parsed.data.method, status: "SUCCEEDED", transactionId, paidAt: new Date(), amountEur: booking.totalEur },
    }),
    prisma.booking.update({ where: { id: booking.id }, data: { status: "CONFIRMED" } }),
  ]);

  const loc = asLocale(locale);
  await sendMail(
    bookingConfirmationEmail({
      locale: loc,
      to: booking.user.email,
      name: booking.user.name,
      reference: booking.reference,
      tourTitle: tr(booking.tour, "title", loc),
      startDate: booking.startDate,
      travelers: booking.travelers,
      totalEur: booking.totalEur,
      method: parsed.data.method,
    }),
  );

  revalidatePath("/[locale]/compte", "layout");
  return { ok: true };
}

/** Client-side cancellation, allowed strictly more than CANCELLATION_DAYS before departure. */
export async function cancelBooking(input: { reference: string }): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "auth" };
  const ref = typeof input.reference === "string" ? input.reference : "";

  const booking = await prisma.booking.findFirst({ where: { reference: ref, userId: session.user.id } });
  if (!booking || booking.status === "CANCELLED") return { ok: false, error: "invalid" };
  if (daysUntil(booking.startDate) <= CANCELLATION_DAYS) return { ok: false, error: "tooLate" };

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
