import "server-only";
import { prisma } from "./prisma";
import { sendMail, type MailInput } from "./mail";
import { mailSettings } from "./env";
import { SITE_URL } from "./site";
import { tr } from "./localized";
import { LOCALES, type Locale } from "./constants";
import fr from "@/messages/fr.json";
import {
  agencyBespokeEmail,
  agencyBookingEmail,
  agencyContactEmail,
  bespokeAckEmail,
  bookingConfirmationEmail,
  contactAckEmail,
} from "./emails";

/**
 * For each contact message, tailor-made request and confirmed booking: a notification to the
 * agency inbox (replyTo = the client) and an acknowledgement to the client in their language.
 * Called after the record is saved, usually from `after()`: a failed email is logged by
 * sendMail and never undoes the record nor the confirmation the visitor sees.
 */

const asLocale = (l: string): Locale => ((LOCALES as readonly string[]).includes(l) ? (l as Locale) : "zh");

async function sendBoth(kind: string, id: string, mails: MailInput[]): Promise<void> {
  const results = await Promise.allSettled(mails.map(sendMail));
  const failed = results.filter((r) => r.status === "rejected" || !r.value.ok).length;
  if (failed) console.error(JSON.stringify({ event: "notify.partial", kind, id, failed, total: mails.length }));
}

export async function notifyContactMessage(id: string): Promise<void> {
  const m = await prisma.contactMessage.findUnique({ where: { id } });
  if (!m) return;
  const { agencyInbox } = mailSettings();
  await sendBoth("contact", id, [
    agencyContactEmail({ ...m, to: agencyInbox, adminUrl: `${SITE_URL}/admin/messages#m-${m.id}` }),
    contactAckEmail({ locale: m.locale, to: m.email, name: m.name, subject: m.subject, message: m.message }),
  ]);
}

export async function notifyCustomRequest(id: string): Promise<void> {
  const r = await prisma.customRequest.findUnique({ where: { id } });
  if (!r) return;
  const { agencyInbox } = mailSettings();
  await sendBoth("custom", id, [
    agencyBespokeEmail({
      ...r,
      to: agencyInbox,
      adminUrl: `${SITE_URL}/admin/demandes#r-${r.id}`,
      interests: r.interests.split(",").filter(Boolean),
      signedIn: Boolean(r.userId),
    }),
    bespokeAckEmail({ locale: r.locale, to: r.email, name: r.name }),
  ]);
}

/** Booking now CONFIRMED and paid. `locale`: the language the client paid in. */
export async function notifyBookingConfirmed(bookingId: string, locale: string): Promise<void> {
  const b = await prisma.booking.findUnique({ where: { id: bookingId }, include: { tour: true, user: true, payment: true, options: true } });
  if (!b || b.status !== "CONFIRMED") return;
  const loc = asLocale(locale);
  const konnect = b.payment?.provider === "KONNECT";
  const method = konnect ? "KONNECT" : (b.payment?.method ?? "CARD");
  const totalTnd = konnect ? b.payment?.amountTnd : undefined;
  const { agencyInbox } = mailSettings();
  const optionNames = fr.options as Record<string, string>;
  await sendBoth("booking", b.id, [
    agencyBookingEmail({
      to: agencyInbox,
      adminUrl: `${SITE_URL}/admin/reservations?q=${encodeURIComponent(b.reference)}`,
      name: b.user.name,
      email: b.user.email,
      phone: b.user.phone,
      wechatId: b.user.wechatId,
      reference: b.reference,
      tourTitle: b.tour.titleFr,
      startDate: b.startDate,
      travelers: b.travelers,
      options: b.options.map((o) => `${optionNames[o.code] ?? o.code}${o.quantity > 1 ? ` × ${o.quantity}` : ""}`),
      totalEur: b.totalEur,
      totalTnd,
      method,
      notes: b.notes,
      locale: loc,
    }),
    bookingConfirmationEmail({
      locale: loc,
      to: b.user.email,
      name: b.user.name,
      reference: b.reference,
      tourTitle: tr(b.tour, "title", loc),
      startDate: b.startDate,
      travelers: b.travelers,
      totalEur: b.totalEur,
      totalTnd,
      method,
      simulated: !konnect,
    }),
  ]);
}
