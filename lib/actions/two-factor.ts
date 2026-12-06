"use server";

import { z } from "zod";
import { updateAdminSession } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/audit";
import bcrypt from "bcryptjs";
import { requireAdminAction, requireAdminPasswordStep } from "@/lib/admin";
import { checkLoginCode, sendLoginCode } from "@/lib/admin-otp";
import { admin2faMethod } from "@/lib/env";
import { readToken, signToken } from "@/lib/signed-token";
import { decryptSecret, generateBackupCodes, hashBackupCode, verifyTotp } from "@/lib/totp";
import { clearHits, isRateLimited, MFA_FAIL_LIMIT, recordHit } from "@/lib/rate-limit";

/**
 * Admin second factor. Each success sends Auth.js a signed proof (valid one minute) that the
 * jwt callback checks before marking the session as complete (auth.config.ts).
 */

type Result = { ok: boolean; error?: "invalid" | "locked" | "expired" | "exhausted"; codes?: string[]; finish?: string };

const codeSchema = z.string().trim().min(6).max(20);

async function markSessionComplete(userId: string) {
  // The team actions ask for the second factor again after 10 minutes (lib/admin-team.ts).
  await prisma.user.update({ where: { id: userId }, data: { mfaVerifiedAt: new Date() } });
  await updateAdminSession({ mfaProof: signToken("mfa", { uid: userId }, 60_000) });
}

async function replaceBackupCodes(userId: string): Promise<string[]> {
  const codes = generateBackupCodes();
  await prisma.$transaction([
    prisma.backupCode.deleteMany({ where: { userId } }),
    prisma.backupCode.createMany({ data: codes.map((c) => ({ userId, codeHash: hashBackupCode(c) })) }),
  ]);
  return codes;
}

/** Wrong codes: 5 per account per 15 minutes, then a pause. */
async function failure(user: { id: string; email?: string | null }, action: string, error: Result["error"] = "invalid", details?: Record<string, string>): Promise<Result> {
  await recordHit(MFA_FAIL_LIMIT.scope, user.id);
  await audit(user, action, null, details);
  return { ok: false, error: (await isRateLimited(MFA_FAIL_LIMIT, user.id)) ? "locked" : error };
}

/** First setup: the code proves the authenticator app holds the secret. Returns the backup codes, shown once. */
export async function confirmTotpSetup(code: string): Promise<Result> {
  const { session, mode } = await requireAdminPasswordStep();
  if (mode !== "setup") return { ok: false, error: "invalid" };
  const parsed = codeSchema.safeParse(code);
  const actor = { id: session.user.id, email: session.user.email };
  if (await isRateLimited(MFA_FAIL_LIMIT, actor.id)) return { ok: false, error: "locked" };
  const user = await prisma.user.findUnique({ where: { id: actor.id }, select: { totpSecret: true } });
  if (!parsed.success || !user?.totpSecret) return failure(actor, "auth.2fa.setup.failed");

  const step = verifyTotp(decryptSecret(user.totpSecret), parsed.data, null);
  if (step === null) return failure(actor, "auth.2fa.setup.failed");

  await prisma.user.update({ where: { id: actor.id }, data: { totpEnabledAt: new Date(), totpLastStep: step } });
  const codes = await replaceBackupCodes(actor.id);
  await clearHits(MFA_FAIL_LIMIT.scope, actor.id);
  await audit(actor, "auth.2fa.enabled");
  // The session is completed by finishTotpSetup, once the codes are saved: updating it here would
  // re-render /admin/2fa, whose guard would redirect to /admin before the codes are shown.
  return { ok: true, codes, finish: signToken("mfa-setup", { uid: actor.id }, 15 * 60_000) };
}

/** After the backup codes are shown: the proof returned by confirmTotpSetup completes the session. */
export async function finishTotpSetup(finish: string): Promise<Result> {
  const { session } = await requireAdminPasswordStep();
  if (readToken("mfa-setup", finish)?.uid !== session.user.id) return { ok: false, error: "invalid" };
  await markSessionComplete(session.user.id);
  return { ok: true };
}

/** Sign-in, second step: a 6-digit code from the app, or one of the backup codes (used once). */
export async function verifySecondFactor(code: string): Promise<Result> {
  const { session, mode } = await requireAdminPasswordStep();
  if (mode !== "verify" && mode !== "email") return { ok: false, error: "invalid" };
  const actor = { id: session.user.id, email: session.user.email };
  if (await isRateLimited(MFA_FAIL_LIMIT, actor.id)) return { ok: false, error: "locked" };
  const parsed = codeSchema.safeParse(code);
  const digits = parsed.success && /^\d{6}$/.test(parsed.data.replace(/\s/g, ""));
  if (!parsed.success) return failure(actor, "auth.2fa.failed", "invalid", mode === "email" ? { method: "email" } : undefined);

  let method: "totp" | "backup" | "email";
  if (mode === "email" && digits) {
    // The code sent by email: valid 10 minutes, once, 5 attempts.
    const checked = await checkLoginCode(actor.id, parsed.data.replace(/\s/g, ""));
    if (checked !== "ok") return failure(actor, "auth.2fa.failed", checked, { method: "email", reason: checked });
    method = "email";
  } else if (digits) {
    const user = await prisma.user.findUnique({ where: { id: actor.id }, select: { totpSecret: true, totpLastStep: true } });
    if (!user?.totpSecret) return failure(actor, "auth.2fa.failed");
    const step = verifyTotp(decryptSecret(user.totpSecret), parsed.data, user.totpLastStep);
    if (step === null) return failure(actor, "auth.2fa.failed");
    // Conditional update: two requests racing with the same code cannot both pass.
    const claimed = await prisma.user.updateMany({
      where: { id: actor.id, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] },
      data: { totpLastStep: step },
    });
    if (claimed.count === 0) return failure(actor, "auth.2fa.failed");
    method = "totp";
  } else {
    const used = await prisma.backupCode.updateMany({
      where: { userId: actor.id, codeHash: hashBackupCode(parsed.data), usedAt: null },
      data: { usedAt: new Date() },
    });
    if (used.count === 0) return failure(actor, "auth.2fa.failed");
    method = "backup";
  }

  await clearHits(MFA_FAIL_LIMIT.scope, actor.id);
  const left = method === "backup" ? await prisma.backupCode.count({ where: { userId: actor.id, usedAt: null } }) : undefined;
  await audit(actor, "auth.login.2fa", null, left === undefined ? { method } : { method, backupCodesLeft: left });
  await markSessionComplete(actor.id);
  return { ok: true };
}

export type ResendResult = { ok: boolean; error?: "tooSoon" | "rateLimited" | "unavailable"; resendIn?: number };

/** "Resend the code": a new code cancels the old one; at most 1 per minute and 5 per hour. */
export async function resendLoginCode(): Promise<ResendResult> {
  const { session, mode } = await requireAdminPasswordStep();
  if (mode !== "email") return { ok: false, error: "unavailable" };
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, email: true, name: true } });
  if (!user) return { ok: false, error: "unavailable" };
  return sendLoginCode(user, "resend");
}

/**
 * Security page: new backup codes (the old ones stop working). Proof: a current code from the app (totp), or the account
 * password (email method, where no app exists).
 */
export async function regenerateBackupCodes(code: string): Promise<Result> {
  const session = await requireAdminAction();
  const actor = { id: session.user.id, email: session.user.email };
  if (await isRateLimited(MFA_FAIL_LIMIT, actor.id)) return { ok: false, error: "locked" };
  if (admin2faMethod() === "email") {
    const account = await prisma.user.findUnique({ where: { id: actor.id }, select: { passwordHash: true } });
    if (!account || typeof code !== "string" || code.length === 0 || code.length > 200 || !(await bcrypt.compare(code, account.passwordHash))) {
      return failure(actor, "auth.2fa.failed");
    }
    const codes = await replaceBackupCodes(actor.id);
    await audit(actor, "auth.2fa.backup.regenerated");
    return { ok: true, codes };
  }
  const user = await prisma.user.findUnique({ where: { id: actor.id }, select: { totpSecret: true, totpLastStep: true } });
  const parsed = codeSchema.safeParse(code);
  const step = parsed.success && user?.totpSecret ? verifyTotp(decryptSecret(user.totpSecret), parsed.data, user.totpLastStep) : null;
  if (step === null) return failure(actor, "auth.2fa.failed");
  await prisma.user.update({ where: { id: actor.id }, data: { totpLastStep: step } });
  const codes = await replaceBackupCodes(actor.id);
  await audit(actor, "auth.2fa.backup.regenerated");
  return { ok: true, codes };
}
