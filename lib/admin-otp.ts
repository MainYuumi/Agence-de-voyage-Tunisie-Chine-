import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { adminLoginCodeEmail } from "./emails";
import { audit } from "./audit";
import { sendMail } from "./mail";
import { prisma } from "./prisma";
import { OTP_SEND_HOUR_LIMIT, OTP_SEND_MINUTE_LIMIT, isRateLimited, recordHit } from "./rate-limit";

/**
 * Admin second factor by email: a 6-digit code (crypto random), stored as a keyed hash only, valid 10 minutes,
 * usable once, 5 attempts then cancelled. One row per admin (AdminLoginCode): sending a new code replaces the old one.
 * Sends: 1 per minute and 5 per hour per account.
 */
export const OTP_TTL_MS = 10 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;

type Actor = { id: string; email: string; name: string };

export function generateOtp(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/** Keyed hash (AUTH_SECRET), bound to the account: a leaked table does not give the codes. */
export function hashOtp(userId: string, code: string): string {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`admin-otp\n${userId}\n${code}`).digest("hex");
}

function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && timingSafeEqual(x, y);
}

export type SendResult = { ok: true; resendIn: number } | { ok: false; error: "tooSoon" | "rateLimited"; resendIn?: number };

/** Seconds before the next send is allowed (0 when it is). */
export async function secondsUntilNextSend(userId: string): Promise<number> {
  const row = await prisma.adminLoginCode.findUnique({ where: { userId }, select: { createdAt: true } });
  if (!row) return 0;
  return Math.max(0, Math.ceil((row.createdAt.getTime() + OTP_SEND_MINUTE_LIMIT.windowMs - Date.now()) / 1000));
}

/**
 * Creates a new code (cancelling the previous one) and emails it. `reason` only labels the audit entry.
 * Refused when the account already got one code this minute or five this hour.
 */
export async function sendLoginCode(user: Actor, reason: "login" | "resend"): Promise<SendResult> {
  if (await isRateLimited(OTP_SEND_MINUTE_LIMIT, user.id)) return { ok: false, error: "tooSoon", resendIn: await secondsUntilNextSend(user.id) };
  if (await isRateLimited(OTP_SEND_HOUR_LIMIT, user.id)) return { ok: false, error: "rateLimited" };
  await recordHit(OTP_SEND_MINUTE_LIMIT.scope, user.id);
  await recordHit(OTP_SEND_HOUR_LIMIT.scope, user.id);

  const code = generateOtp();
  const data = { codeHash: hashOtp(user.id, code), expiresAt: new Date(Date.now() + OTP_TTL_MS), attempts: 0, createdAt: new Date() };
  await prisma.adminLoginCode.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
  await sendMail(adminLoginCodeEmail({ to: user.email, name: user.name, code, minutes: OTP_TTL_MS / 60_000 }));
  await audit({ id: user.id, email: user.email }, reason === "resend" ? "auth.2fa.code.resent" : "auth.2fa.code.sent");
  return { ok: true, resendIn: OTP_SEND_MINUTE_LIMIT.windowMs / 1000 };
}

/** A valid code is waiting for this admin. */
export async function hasActiveLoginCode(userId: string): Promise<boolean> {
  const row = await prisma.adminLoginCode.findUnique({ where: { userId }, select: { expiresAt: true, attempts: true } });
  return Boolean(row && row.expiresAt.getTime() > Date.now() && row.attempts < OTP_MAX_ATTEMPTS);
}

export type CheckResult = "ok" | "invalid" | "expired" | "exhausted";

/**
 * Checks a code. Every check costs one attempt, taken before the comparison (conditional update: two parallel
 * requests cannot share an attempt). The fifth wrong one cancels the code; a right one deletes it, so it works once.
 */
export async function checkLoginCode(userId: string, code: string): Promise<CheckResult> {
  const now = new Date();
  const row = await prisma.adminLoginCode.findUnique({ where: { userId } });
  if (!row) return "expired";
  if (row.expiresAt <= now) {
    await prisma.adminLoginCode.deleteMany({ where: { userId } });
    return "expired";
  }
  const taken = await prisma.adminLoginCode.updateMany({
    where: { userId, attempts: { lt: OTP_MAX_ATTEMPTS }, expiresAt: { gt: now } },
    data: { attempts: { increment: 1 } },
  });
  if (taken.count === 0) {
    await prisma.adminLoginCode.deleteMany({ where: { userId } });
    return "exhausted";
  }
  if (sameHash(row.codeHash, hashOtp(userId, code))) {
    // Deleting by hash: only one of two parallel requests with the right code gets count 1.
    const used = await prisma.adminLoginCode.deleteMany({ where: { userId, codeHash: row.codeHash } });
    return used.count === 1 ? "ok" : "invalid";
  }
  if (row.attempts + 1 >= OTP_MAX_ATTEMPTS) {
    await prisma.adminLoginCode.deleteMany({ where: { userId } });
    return "exhausted";
  }
  return "invalid";
}

