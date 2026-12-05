"use server";

import { createHash } from "node:crypto";
import { z } from "zod";
import { requireAdminAction } from "@/lib/admin";
import { audit } from "@/lib/audit";
import { buildCarnet, carnetFilename, loadCarnetData } from "@/lib/carnet";
import { LOCALES } from "@/lib/constants";
import { carnetEmail } from "@/lib/emails";
import { sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { readToken, signToken } from "@/lib/signed-token";

/**
 * Travel notebook of a booking (admin only). Two steps, so that nothing leaves unread: `previewCarnet` builds the PDF and
 * returns a signed proof of exactly what was shown (booking, language, note, 30 minutes); `sendCarnet` refuses to send
 * unless it is given the proof for the same content, then builds the PDF again and emails it.
 */
const inputSchema = z.object({
  bookingId: z.string().min(1).max(40),
  locale: z.enum(LOCALES),
  note: z.string().max(1500).default(""),
});
export type CarnetInput = z.input<typeof inputSchema>;

const digest = (i: z.infer<typeof inputSchema>) => createHash("sha256").update(`${i.bookingId}\n${i.locale}\n${i.note}`).digest("base64url");
const PROOF_TTL = 30 * 60_000;

export type PreviewResult = { ok: true; pdfBase64: string; filename: string; proof: string } | { ok: false; error: string };

export async function previewCarnet(raw: CarnetInput): Promise<PreviewResult> {
  const session = await requireAdminAction();
  const parsed = inputSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Données invalides." };
  const input = { ...parsed.data, note: parsed.data.note.trim() };
  const data = await loadCarnetData(input.bookingId, input.locale);
  if (!data) return { ok: false, error: "Réservation introuvable." };
  if (data.status === "CANCELLED") return { ok: false, error: "Cette réservation est annulée." };
  const pdf = await buildCarnet(data, input.locale, input.note);
  await audit({ id: session.user.id, email: session.user.email }, "booking.carnet.preview", data.reference, { locale: input.locale });
  return {
    ok: true,
    pdfBase64: Buffer.from(pdf).toString("base64"),
    filename: carnetFilename(data.reference, input.locale),
    proof: signToken("carnet", { d: digest(input) }, PROOF_TTL),
  };
}

export async function sendCarnet(raw: CarnetInput & { proof: string }): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await requireAdminAction();
  const parsed = inputSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Données invalides." };
  const input = { ...parsed.data, note: parsed.data.note.trim() };
  const proof = readToken("carnet", raw.proof);
  if (!proof || proof.d !== digest(input)) return { ok: false, error: "Le carnet a changé depuis l’aperçu : générez-le à nouveau et relisez-le." };

  const data = await loadCarnetData(input.bookingId, input.locale);
  if (!data || data.status === "CANCELLED") return { ok: false, error: "Réservation introuvable ou annulée." };
  const booking = await prisma.booking.findUnique({ where: { id: input.bookingId }, select: { user: { select: { email: true } } } });
  if (!booking) return { ok: false, error: "Réservation introuvable." };

  const pdf = Buffer.from(await buildCarnet(data, input.locale, input.note));
  const sent = await sendMail(carnetEmail({ locale: input.locale, to: booking.user.email, name: data.clientName, tour: data.tourTitle, filename: carnetFilename(data.reference, input.locale), pdf }));
  if (!sent.ok) return { ok: false, error: "L’email n’a pas pu être envoyé (voir les journaux du serveur)." };
  await audit({ id: session.user.id, email: session.user.email }, "booking.carnet.send", data.reference, { locale: input.locale });
  return { ok: true };
}
