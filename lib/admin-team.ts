import { createHmac, randomBytes } from "node:crypto";

/** Team management (invitations, re-verification). The pure rules live here so the tests can run them. */
export const INVITE_TTL_MS = 48 * 3_600_000;
/** Team actions ask for the second factor again when the last check is older than this. */
export const MFA_FRESH_MS = 10 * 60_000;

/** 256 random bits, URL-safe: the invitation link carries this; only its keyed hash is stored. */
export function newInviteToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashInviteToken(token: string): string {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`admin-invite\n${token}`).digest("hex");
}

export type InviteState = "valid" | "used" | "revoked" | "expired";

export function inviteState(row: { expiresAt: Date; usedAt: Date | null; revokedAt: Date | null }, now = new Date()): InviteState {
  if (row.usedAt) return "used";
  if (row.revokedAt) return "revoked";
  return row.expiresAt.getTime() > now.getTime() ? "valid" : "expired";
}

export function isMfaFresh(verifiedAt: Date | null | undefined, now = new Date()): boolean {
  return Boolean(verifiedAt && now.getTime() - verifiedAt.getTime() <= MFA_FRESH_MS);
}

/** The address typed to confirm a removal must match the account's, without regard to case or surrounding spaces. */
export function sameEmail(typed: string, email: string): boolean {
  return typed.trim().toLowerCase() === email.trim().toLowerCase();
}
