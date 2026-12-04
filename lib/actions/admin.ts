"use server";

import { revalidatePath } from "next/cache";
import type { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminAction } from "@/lib/admin";
import { audit, type Actor } from "@/lib/audit";
import { sendMail } from "@/lib/mail";
import { replyEmail } from "@/lib/emails";
import {
  articleSchema,
  bookingStatusSchema,
  experienceSchema,
  requestUpdateSchema,
  roleSchema,
  tourSchema,
  type ArticleFormInput,
  type ExperienceFormInput,
  type TourFormInput,
} from "@/lib/admin-validators";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

function fail(error: ZodError): ActionResult {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
  return { ok: false, error: "Certains champs sont invalides.", fieldErrors };
}

const revalidateSite = () => revalidatePath("/", "layout");

/** Admin check (role in the database + second factor), then the actor for the audit trail. */
async function adminActor(): Promise<NonNullable<Actor>> {
  const session = await requireAdminAction();
  return { id: session.user.id, email: session.user.email };
}

async function slugTaken(model: "tour" | "experience" | "article", slug: string, id?: string) {
  const where = { slug, NOT: id ? { id } : undefined };
  const found =
    model === "tour"
      ? await prisma.tour.findFirst({ where, select: { id: true } })
      : model === "experience"
        ? await prisma.experience.findFirst({ where, select: { id: true } })
        : await prisma.article.findFirst({ where, select: { id: true } });
  return Boolean(found);
}

/** Live uniqueness check for the slug field (debounced on the client; the save action checks again). */
export async function isSlugAvailable(model: "tour" | "experience" | "article", slug: string, id?: string): Promise<{ available: boolean }> {
  await requireAdminAction();
  if (!["tour", "experience", "article"].includes(model) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { available: false };
  return { available: !(await slugTaken(model, slug, id)) };
}

/* ---------- Tours ---------- */

export async function saveTour(input: TourFormInput, id?: string): Promise<ActionResult> {
  const actor = await adminActor();
  const parsed = tourSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error);
  const { days, images, priceTnd, singleSupplementTnd, ...rest } = parsed.data;
  const data = { ...rest, priceTnd: priceTnd * 1000, singleSupplementTnd: singleSupplementTnd * 1000 };
  const isNew = !id;
  if (await slugTaken("tour", data.slug, id)) return { ok: false, error: "Ce slug est déjà utilisé.", fieldErrors: { slug: "Déjà utilisé" } };

  const nested = {
    durationDays: days.length,
    heroAlt: "",
    days: { create: days.map((d, i) => ({ ...d, dayNumber: i + 1 })) },
    images: { create: images.map((img, i) => ({ ...img, sortOrder: i })) },
  };

  if (id) {
    await prisma.$transaction([
      prisma.tourDay.deleteMany({ where: { tourId: id } }),
      prisma.tourImage.deleteMany({ where: { tourId: id } }),
      prisma.tour.update({ where: { id }, data: { ...data, ...nested } }),
    ]);
  } else {
    const created = await prisma.tour.create({ data: { ...data, ...nested } });
    id = created.id;
  }
  await audit(actor, isNew ? "tour.create" : "tour.update", data.slug, { id });
  revalidateSite();
  return { ok: true, id };
}

export async function setTourPublished(id: string, published: boolean): Promise<ActionResult> {
  const actor = await adminActor();
  const tour = await prisma.tour.update({ where: { id }, data: { published }, select: { slug: true } });
  await audit(actor, published ? "tour.publish" : "tour.unpublish", tour.slug, { id });
  revalidateSite();
  return { ok: true };
}

export async function deleteTour(id: string): Promise<ActionResult> {
  const actor = await adminActor();
  const bookings = await prisma.booking.count({ where: { tourId: id } });
  if (bookings > 0) {
    return { ok: false, error: `Ce circuit a ${bookings} réservation(s) : passez-le en brouillon plutôt que de le supprimer.` };
  }
  const tour = await prisma.tour.delete({ where: { id }, select: { slug: true } });
  await audit(actor, "tour.delete", tour.slug, { id });
  revalidateSite();
  return { ok: true };
}

/* ---------- Experiences ---------- */

export async function saveExperience(input: ExperienceFormInput, id?: string): Promise<ActionResult> {
  const actor = await adminActor();
  const parsed = experienceSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error);
  if (await slugTaken("experience", parsed.data.slug, id)) return { ok: false, error: "Ce slug est déjà utilisé.", fieldErrors: { slug: "Déjà utilisé" } };
  const row = id
    ? await prisma.experience.update({ where: { id }, data: parsed.data })
    : await prisma.experience.create({ data: parsed.data });
  await audit(actor, id ? "experience.update" : "experience.create", row.slug, { id: row.id });
  revalidateSite();
  return { ok: true, id: row.id };
}

export async function deleteExperience(id: string): Promise<ActionResult> {
  const actor = await adminActor();
  const experience = await prisma.experience.delete({ where: { id }, select: { slug: true } });
  await audit(actor, "experience.delete", experience.slug, { id });
  revalidateSite();
  return { ok: true };
}

/* ---------- Articles ---------- */

export async function saveArticle(input: ArticleFormInput, id?: string): Promise<ActionResult> {
  const actor = await adminActor();
  const parsed = articleSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error);
  if (await slugTaken("article", parsed.data.slug, id)) return { ok: false, error: "Ce slug est déjà utilisé.", fieldErrors: { slug: "Déjà utilisé" } };
  const data = { ...parsed.data, publishedAt: new Date(`${parsed.data.publishedAt}T00:00:00.000Z`) };
  const row = id ? await prisma.article.update({ where: { id }, data }) : await prisma.article.create({ data });
  await audit(actor, id ? "article.update" : "article.create", row.slug, { id: row.id });
  revalidateSite();
  return { ok: true, id: row.id };
}

export async function deleteArticle(id: string): Promise<ActionResult> {
  const actor = await adminActor();
  const article = await prisma.article.delete({ where: { id }, select: { slug: true } });
  await audit(actor, "article.delete", article.slug, { id });
  revalidateSite();
  return { ok: true };
}

/* ---------- Bookings ---------- */

export async function setBookingStatus(input: { id: string; status: string }): Promise<ActionResult> {
  const actor = await adminActor();
  const parsed = bookingStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Statut invalide" };
  const { id, status } = parsed.data;
  const paymentStatus = status === "CONFIRMED" ? "SUCCEEDED" : status === "CANCELLED" ? "FAILED" : "PENDING";
  const before = await prisma.booking.findUnique({ where: { id }, select: { reference: true, status: true } });
  if (!before) return { ok: false, error: "Réservation introuvable" };
  await prisma.$transaction([
    prisma.booking.update({ where: { id }, data: { status } }),
    prisma.payment.updateMany({
      where: { bookingId: id },
      data: { status: paymentStatus, paidAt: status === "CONFIRMED" ? new Date() : undefined },
    }),
  ]);
  await audit(actor, "booking.status", before.reference, { from: before.status, to: status });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/* ---------- Requests & messages ---------- */

export async function updateRequest(input: {
  id: string;
  kind: "custom" | "contact";
  status: string;
  reply?: string;
  sendEmail?: boolean;
}): Promise<ActionResult & { emailed?: boolean }> {
  const actor = await adminActor();
  const parsed = requestUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Données invalides" };
  const { id, kind, status, reply, sendEmail } = parsed.data;
  const data = { status, reply: reply || null, repliedAt: reply ? new Date() : null };

  const row =
    kind === "custom"
      ? await prisma.customRequest.update({ where: { id }, data })
      : await prisma.contactMessage.update({ where: { id }, data });

  let emailed = false;
  if (reply && sendEmail) {
    const subject = "subject" in row ? row.subject : "Votre voyage sur-mesure";
    const res = await sendMail(replyEmail({ locale: row.locale, to: row.email, subject, message: reply }));
    emailed = res.ok;
  }
  await audit(actor, kind === "custom" ? "request.update" : "message.update", id, { status, replied: Boolean(reply), emailed });
  revalidatePath("/admin", "layout");
  revalidatePath("/[locale]/compte", "layout");
  return { ok: true, emailed };
}

/* ---------- Users ---------- */

export async function setUserRole(input: { id: string; role: string }): Promise<ActionResult> {
  const actor = await adminActor();
  const parsed = roleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Rôle invalide" };
  if (parsed.data.id === actor.id && parsed.data.role !== "ADMIN") {
    return { ok: false, error: "Vous ne pouvez pas retirer votre propre rôle administrateur." };
  }
  const user = await prisma.user.update({ where: { id: parsed.data.id }, data: { role: parsed.data.role }, select: { email: true } });
  // A promoted user sets up the second factor at the next sign-in (lib/admin.ts).
  await audit(actor, "user.role", user.email, { role: parsed.data.role });
  revalidatePath("/admin/utilisateurs");
  return { ok: true };
}
