import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "./prisma";

/**
 * Password reset links without a table: the token carries the user id and an
 * expiry, signed with AUTH_SECRET *and the account's current password hash*.
 * Once the password changes, the hash changes and every earlier link stops
 * working: a link can be used only once, and expires after an hour.
 */
const TTL_MS = 60 * 60 * 1000;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const unb64 = (s: string) => Buffer.from(s, "base64url").toString("utf8");
const sign = (payload: string, passwordHash: string) => createHmac("sha256", secret()).update(`${payload}.${passwordHash}`).digest("base64url");

export function createResetToken(user: { id: string; passwordHash: string }, now = Date.now()): string {
  const payload = b64(JSON.stringify({ uid: user.id, exp: now + TTL_MS }));
  return `${payload}.${sign(payload, user.passwordHash)}`;
}

/** The account the token was issued for, if the token is intact, unexpired and unused. */
export async function verifyResetToken(token: string, now = Date.now()): Promise<{ id: string; email: string } | null> {
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  let data: { uid?: unknown; exp?: unknown };
  try {
    data = JSON.parse(unb64(payload));
  } catch {
    return null;
  }
  if (typeof data.uid !== "string" || typeof data.exp !== "number" || data.exp < now) return null;
  const user = await prisma.user.findUnique({ where: { id: data.uid }, select: { id: true, email: true, passwordHash: true } });
  if (!user) return null;
  const expected = Buffer.from(sign(payload, user.passwordHash));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return { id: user.id, email: user.email };
}
