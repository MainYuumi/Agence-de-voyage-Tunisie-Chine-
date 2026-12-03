import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "./prisma";

/**
 * Rate limiting stored in the database (serverless instances share no memory).
 * Only a keyed hash of scope + IP is kept, never the IP (personal data), and
 * entries older than a day are removed as new ones arrive.
 */

const DAY = 86_400_000;

/** Client IP behind Vercel's proxy (first address of x-forwarded-for), "unknown" otherwise. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "unknown";
}

function keyFor(scope: string, ip: string): string {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`${scope}\n${ip}`).digest("hex");
}

export type Limit = { scope: string; max: number; windowMs: number };

/** Public forms: 3 messages per hour and per IP. */
export const FORM_LIMIT = { max: 3, windowMs: 3_600_000 } as const;

/** True when `ip` already used up its `max` attempts in the window. */
export async function isRateLimited({ scope, max, windowMs }: Limit, ip: string): Promise<boolean> {
  const count = await prisma.rateLimitHit.count({ where: { key: keyFor(scope, ip), createdAt: { gt: new Date(Date.now() - windowMs) } } });
  return count >= max;
}

/** Counts one attempt for `ip`. */
export async function recordHit(scope: string, ip: string): Promise<void> {
  await prisma.rateLimitHit.create({ data: { key: keyFor(scope, ip) } });
  // Housekeeping, about once every 50 hits.
  if (Math.random() < 0.02) await prisma.rateLimitHit.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - DAY) } } });
}
