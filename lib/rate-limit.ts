import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "./prisma";

/**
 * Rate limiting stored in the database (serverless instances share no memory).
 * Only a keyed hash of scope + subject (IP, email, account id) is kept, never the IP or
 * the address itself (personal data), and
 * entries older than a day are removed as new ones arrive.
 */

const DAY = 86_400_000;

/** Client IP behind Vercel's proxy (first address of x-forwarded-for), "unknown" otherwise. */
export function ipFromHeaders(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "unknown";
}

export async function clientIp(): Promise<string> {
  return ipFromHeaders(await headers());
}

function keyFor(scope: string, ip: string): string {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`${scope}\n${ip}`).digest("hex");
}

export type Limit = { scope: string; max: number; windowMs: number };

const MIN = 60_000;
/** Public forms: 3 messages per hour and per IP. */
export const FORM_LIMIT = { max: 3, windowMs: 60 * MIN } as const;
/** Sign-in attempts per IP, whatever the account. */
export const LOGIN_IP_LIMIT = { scope: "login:ip", max: 20, windowMs: 15 * MIN } as const;
/** Failed sign-ins per email address: the fifth blocks it for about 15 minutes. */
export const LOGIN_FAIL_LIMIT = { scope: "login:fail", max: 5, windowMs: 15 * MIN } as const;
/** Account creations per IP. */
export const SIGNUP_LIMIT = { scope: "signup:ip", max: 5, windowMs: 60 * MIN } as const;
/** Password-reset or verification emails: per IP and per address. */
export const MAIL_IP_LIMIT = { scope: "account-mail:ip", max: 5, windowMs: 60 * MIN } as const;
export const MAIL_ADDRESS_LIMIT = { scope: "account-mail:address", max: 3, windowMs: 60 * MIN } as const;
/** AI features (trip composer, photo search): 10 calls to the provider per visitor (IP fingerprint) and per hour, each. */
export const AI_COMPOSE_LIMIT = { scope: "ai:compose", max: 10, windowMs: 60 * MIN } as const;
export const AI_PHOTO_LIMIT = { scope: "ai:photo", max: 10, windowMs: 60 * MIN } as const;
/** Admin sign-in code by email: one send per minute and five per hour, per account (a new send cancels the previous code). */
export const OTP_SEND_MINUTE_LIMIT = { scope: "mfa:otp:minute", max: 1, windowMs: MIN } as const;
export const OTP_SEND_HOUR_LIMIT = { scope: "mfa:otp:hour", max: 5, windowMs: 60 * MIN } as const;
/** Admin invitations sent: ten per hour per administrator. */
export const TEAM_INVITE_LIMIT = { scope: "team:invite", max: 10, windowMs: 60 * MIN } as const;
/** Invitation links opened to create a password: per IP. */
export const INVITE_ACCEPT_LIMIT = { scope: "team:accept", max: 10, windowMs: 60 * MIN } as const;
/** Wrong second-factor codes per admin account. */
export const MFA_FAIL_LIMIT = { scope: "mfa:fail", max: 5, windowMs: 15 * MIN } as const;

/**
 * True when `subject` (an IP, an email address, an account id) already used up its `max`
 * attempts in the window.
 */
export async function isRateLimited({ scope, max, windowMs }: Limit, subject: string): Promise<boolean> {
  return (await countHits({ scope, windowMs }, subject)) >= max;
}

export async function countHits({ scope, windowMs }: { scope: string; windowMs: number }, subject: string): Promise<number> {
  return prisma.rateLimitHit.count({ where: { key: keyFor(scope, subject), createdAt: { gt: new Date(Date.now() - windowMs) } } });
}

/** Forgets the attempts of `subject` (e.g. failed sign-ins, once the right password is given). */
export async function clearHits(scope: string, subject: string): Promise<void> {
  await prisma.rateLimitHit.deleteMany({ where: { key: keyFor(scope, subject) } });
}

/** Counts one attempt for `subject`. */
export async function recordHit(scope: string, subject: string): Promise<void> {
  await prisma.rateLimitHit.create({ data: { key: keyFor(scope, subject) } });
  // Housekeeping, about once every 50 hits.
  if (Math.random() < 0.02) await prisma.rateLimitHit.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - DAY) } } });
}
