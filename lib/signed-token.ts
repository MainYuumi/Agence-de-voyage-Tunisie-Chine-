import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Short signed tokens without a table: base64url(JSON payload) + HMAC-SHA256 with AUTH_SECRET.
 * The purpose is part of the signature, so a token made for one use (email verification,
 * second-factor proof…) is worthless for another. No Next.js import: the Auth.js callbacks
 * use it too.
 */
function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

const mac = (purpose: string, payload: string) => createHmac("sha256", secret()).update(`${purpose}.${payload}`).digest("base64url");

export function signToken(purpose: string, data: Record<string, string | number>, ttlMs: number, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ ...data, exp: now + ttlMs }), "utf8").toString("base64url");
  return `${payload}.${mac(purpose, payload)}`;
}

/** The token's data if it is intact, made for `purpose` and unexpired; null otherwise. */
export function readToken(purpose: string, token: unknown, now = Date.now()): Record<string, unknown> | null {
  if (typeof token !== "string" || token.length > 2048) return null;
  const [payload, given] = token.split(".");
  if (!payload || !given) return null;
  const expected = Buffer.from(mac(purpose, payload));
  const actual = Buffer.from(given);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<string, unknown>;
    return typeof data.exp === "number" && data.exp >= now ? data : null;
  } catch {
    return null;
  }
}
