import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hashInviteToken, INVITE_TTL_MS, inviteState, isMfaFresh, MFA_FRESH_MS, newInviteToken, sameEmail } from "@/lib/admin-team";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-06T12:00:00Z"));
  process.env.AUTH_SECRET = "x".repeat(40);
});
afterEach(() => vi.useRealTimers());

describe("invitation d'administrateur", () => {
  it("jeton aléatoire, empreinte stable et différente du jeton", () => {
    const a = newInviteToken();
    const b = newInviteToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(hashInviteToken(a)).toBe(hashInviteToken(a));
    expect(hashInviteToken(a)).not.toBe(hashInviteToken(b));
    expect(hashInviteToken(a)).not.toContain(a);
  });

  it("valable 48 h, puis expirée ; usage unique ; révocable", () => {
    const now = new Date();
    const base = { expiresAt: new Date(now.getTime() + INVITE_TTL_MS), usedAt: null, revokedAt: null };
    expect(INVITE_TTL_MS).toBe(48 * 3_600_000);
    expect(inviteState(base)).toBe("valid");
    vi.setSystemTime(new Date(now.getTime() + INVITE_TTL_MS - 1000));
    expect(inviteState(base)).toBe("valid");
    vi.setSystemTime(new Date(now.getTime() + INVITE_TTL_MS + 1000));
    expect(inviteState(base)).toBe("expired");
    expect(inviteState({ ...base, usedAt: new Date() })).toBe("used");
    expect(inviteState({ ...base, revokedAt: new Date() })).toBe("revoked");
  });
});

describe("second facteur récent", () => {
  it("accepté pendant 10 minutes, redemandé ensuite", () => {
    const at = new Date();
    expect(isMfaFresh(at)).toBe(true);
    vi.setSystemTime(new Date(at.getTime() + MFA_FRESH_MS));
    expect(isMfaFresh(at)).toBe(true);
    vi.setSystemTime(new Date(at.getTime() + MFA_FRESH_MS + 1));
    expect(isMfaFresh(at)).toBe(false);
    expect(isMfaFresh(null)).toBe(false);
  });
});

describe("retrait : confirmation par l'adresse", () => {
  it("insensible à la casse et aux espaces autour", () => {
    expect(sameEmail("  Admin@Jasminsecret.TN ", "admin@jasminsecret.tn")).toBe(true);
    expect(sameEmail("autre@jasminsecret.tn", "admin@jasminsecret.tn")).toBe(false);
    expect(sameEmail("", "admin@jasminsecret.tn")).toBe(false);
  });
});
