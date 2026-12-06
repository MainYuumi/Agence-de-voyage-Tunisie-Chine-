"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminAction } from "@/lib/admin";
import { checkLoginCode, sendLoginCode } from "@/lib/admin-otp";
import { hashInviteToken, INVITE_TTL_MS, inviteState, isMfaFresh, newInviteToken, sameEmail } from "@/lib/admin-team";
import { audit } from "@/lib/audit";
import { adminInvitationEmail } from "@/lib/emails";
import { admin2faMethod } from "@/lib/env";
import { sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { clearHits, clientIp, INVITE_ACCEPT_LIMIT, isRateLimited, MFA_FAIL_LIMIT, recordHit, TEAM_INVITE_LIMIT } from "@/lib/rate-limit";
import { SITE_URL } from "@/lib/site";
import { decryptSecret, verifyTotp } from "@/lib/totp";
import { passwordSchema } from "@/lib/validators";

/**
 * Team management. Every action: administrator checked in the database (requireAdminAction), second factor checked
 * less than 10 minutes ago (otherwise `reverify`: the page asks for a code, then the action is sent again), audit trail.
 */

type Failure = { ok: false; error: string };
export type TeamResult = { ok: true } | Failure;

async function actor() {
  const session = await requireAdminAction();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, email: true, name: true, mfaVerifiedAt: true } });
  if (!user) throw new Error("Forbidden");
  return user;
}

/* ---------- Re-verification ---------- */

export type ReverifyStart = { ok: true; method: "email" | "totp"; resendIn?: number } | { ok: false; error: "tooSoon" | "rateLimited"; resendIn?: number };

/** Opens the check: in email mode a code is sent; with an authenticator app nothing to send. */
export async function startReverification(): Promise<ReverifyStart> {
  const me = await actor();
  if (admin2faMethod() !== "email") return { ok: true, method: "totp" };
  const sent = await sendLoginCode(me, "resend");
  return sent.ok ? { ok: true, method: "email", resendIn: sent.resendIn } : sent;
}

export async function confirmReverification(code: string): Promise<TeamResult> {
  const me = await actor();
  if (await isRateLimited(MFA_FAIL_LIMIT, me.id)) return { ok: false, error: "locked" };
  const digits = z.string().trim().regex(/^\d{6}$/).safeParse(code.replace(/\s/g, ""));
  const fail = async (error: string): Promise<Failure> => {
    await recordHit(MFA_FAIL_LIMIT.scope, me.id);
    await audit(me, "team.reverify.failed");
    return { ok: false, error: (await isRateLimited(MFA_FAIL_LIMIT, me.id)) ? "locked" : error };
  };
  if (!digits.success) return fail("invalid");
  if (admin2faMethod() === "email") {
    const checked = await checkLoginCode(me.id, digits.data);
    if (checked !== "ok") return fail(checked);
  } else {
    const row = await prisma.user.findUnique({ where: { id: me.id }, select: { totpSecret: true, totpLastStep: true } });
    if (!row?.totpSecret) return fail("invalid");
    const step = verifyTotp(decryptSecret(row.totpSecret), digits.data, row.totpLastStep);
    if (step === null) return fail("invalid");
    const claimed = await prisma.user.updateMany({ where: { id: me.id, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] }, data: { totpLastStep: step } });
    if (claimed.count === 0) return fail("invalid");
  }
  await clearHits(MFA_FAIL_LIMIT.scope, me.id);
  await prisma.user.update({ where: { id: me.id }, data: { mfaVerifiedAt: new Date() } });
  await audit(me, "team.reverified");
  return { ok: true };
}

/* ---------- Invitations ---------- */

const emailSchema = z.string().trim().toLowerCase().email().max(120);

export async function inviteAdmin(input: { email: string }): Promise<TeamResult> {
  const me = await actor();
  if (!isMfaFresh(me.mfaVerifiedAt)) return { ok: false, error: "reverify" };
  const email = emailSchema.safeParse(input.email);
  if (!email.success) return { ok: false, error: "email" };
  if (await isRateLimited(TEAM_INVITE_LIMIT, me.id)) return { ok: false, error: "rateLimited" };
  if (await prisma.user.findUnique({ where: { email: email.data }, select: { id: true } })) return { ok: false, error: "exists" };

  await recordHit(TEAM_INVITE_LIMIT.scope, me.id);
  // A new invitation cancels the earlier ones for the same address.
  await prisma.adminInvitation.updateMany({ where: { email: email.data, usedAt: null, revokedAt: null }, data: { revokedAt: new Date() } });
  const token = newInviteToken();
  await prisma.adminInvitation.create({
    data: { email: email.data, tokenHash: hashInviteToken(token), invitedById: me.id, invitedByEmail: me.email, expiresAt: new Date(Date.now() + INVITE_TTL_MS) },
  });
  await sendMail(adminInvitationEmail({ to: email.data, inviter: me.name, url: `${SITE_URL}/admin/invitation/${token}`, hours: INVITE_TTL_MS / 3_600_000 }));
  await audit(me, "team.invite", email.data);
  revalidatePath("/admin/utilisateurs/equipe");
  return { ok: true };
}

export async function revokeInvitation(id: string): Promise<TeamResult> {
  const me = await actor();
  if (!isMfaFresh(me.mfaVerifiedAt)) return { ok: false, error: "reverify" };
  const row = await prisma.adminInvitation.findUnique({ where: { id } });
  if (!row) return { ok: false, error: "notFound" };
  const done = await prisma.adminInvitation.updateMany({ where: { id, usedAt: null, revokedAt: null }, data: { revokedAt: new Date() } });
  if (done.count) await audit(me, "team.invite.revoke", row.email);
  revalidatePath("/admin/utilisateurs/equipe");
  return { ok: true };
}

/** The invited person creates their password: public action, protected by the single-use token and a per-IP limit. */
const acceptSchema = z
  .object({ token: z.string().min(20).max(80), name: z.string().trim().min(2).max(80), password: passwordSchema, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "passwordMismatch" });

export type AcceptResult = { ok: true } | { ok: false; error: "invalid" | "rateLimited" | "closed" | "exists"; fieldErrors?: Record<string, string> };

export async function acceptInvitation(input: { token: string; name: string; password: string; confirmPassword: string }): Promise<AcceptResult> {
  const ip = await clientIp();
  if (await isRateLimited(INVITE_ACCEPT_LIMIT, ip)) return { ok: false, error: "rateLimited" };
  await recordHit(INVITE_ACCEPT_LIMIT.scope, ip);
  const parsed = acceptSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "invalid", fieldErrors };
  }
  const invitation = await prisma.adminInvitation.findUnique({ where: { tokenHash: hashInviteToken(parsed.data.token) } });
  if (!invitation || inviteState(invitation) !== "valid") return { ok: false, error: "closed" };
  if (await prisma.user.findUnique({ where: { email: invitation.email }, select: { id: true } })) return { ok: false, error: "exists" };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  try {
    const user = await prisma.$transaction(async (tx) => {
      // Single use: only the request that flips `usedAt` goes on.
      const claimed = await tx.adminInvitation.updateMany({ where: { id: invitation.id, usedAt: null, revokedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
      if (claimed.count !== 1) throw new Error("closed");
      // The address received the link: it counts as confirmed.
      return tx.user.create({ data: { email: invitation.email, name: parsed.data.name, passwordHash, role: "ADMIN", preferredLocale: "fr", emailVerified: new Date() }, select: { id: true, email: true } });
    });
    await audit(user, "team.invite.accepted", user.email, { invitedBy: invitation.invitedByEmail });
    return { ok: true };
  } catch {
    return { ok: false, error: "closed" };
  }
}

/* ---------- Removal ---------- */

export async function removeAdmin(input: { id: string; emailConfirm: string }): Promise<TeamResult> {
  const me = await actor();
  if (!isMfaFresh(me.mfaVerifiedAt)) return { ok: false, error: "reverify" };
  if (input.id === me.id) return { ok: false, error: "self" };
  const target = await prisma.user.findUnique({ where: { id: input.id }, select: { id: true, email: true, role: true } });
  if (!target || target.role !== "ADMIN") return { ok: false, error: "notFound" };
  if (!sameEmail(input.emailConfirm, target.email)) return { ok: false, error: "confirm" };
  // The account stays (bookings, requests) as a client; the role is read in the database on every request, so the effect is immediate.
  await prisma.$transaction([
    prisma.user.update({ where: { id: target.id }, data: { role: "CLIENT", mfaVerifiedAt: null } }),
    prisma.backupCode.deleteMany({ where: { userId: target.id } }),
    prisma.adminLoginCode.deleteMany({ where: { userId: target.id } }),
  ]);
  await audit(me, "team.remove", target.email);
  revalidatePath("/admin/utilisateurs/equipe");
  return { ok: true };
}
