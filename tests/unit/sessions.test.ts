import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JWT } from "next-auth/jwt";
import { authConfig, ADMIN_IDLE_MS, ADMIN_SESSION_MS } from "@/auth.config";
import { idleState } from "@/lib/admin-idle";
import { signToken } from "@/lib/signed-token";

/** The Auth.js jwt callback, called as Auth.js does: with `user` at sign-in, then on every request. */
type JwtArgs = { token: JWT; user?: Record<string, unknown>; trigger?: "signIn" | "update"; session?: unknown };
const jwt = (args: JwtArgs) => (authConfig.callbacks.jwt as unknown as (a: JwtArgs) => JWT | null)(args);

const HOUR = 60 * 60 * 1000;
const signIn = (user: Record<string, unknown>) => jwt({ token: {} as JWT, user, trigger: "signIn" }) as JWT;

describe("expiration des sessions (fausse horloge)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-03T08:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("sans « Se souvenir de moi » : 12 heures", () => {
    const token = signIn({ id: "u1", role: "CLIENT", name: "Li", remember: false });
    vi.advanceTimersByTime(12 * HOUR - 60_000);
    expect(jwt({ token })).not.toBeNull();
    vi.advanceTimersByTime(2 * 60_000);
    expect(jwt({ token })).toBeNull();
  });

  it("avec « Se souvenir de moi » : la session continue au-delà de 12 heures (30 jours, durée du cookie)", () => {
    const token = signIn({ id: "u1", role: "CLIENT", name: "Li", remember: true });
    vi.advanceTimersByTime(29 * 24 * HOUR);
    expect(jwt({ token })).not.toBeNull();
    expect(authConfig.session.maxAge).toBe(30 * 24 * 60 * 60);
  });

  it("administrateur : 8 heures au plus, même en activité et avec « Se souvenir de moi »", () => {
    expect(ADMIN_SESSION_MS).toBe(8 * HOUR);
    const token = signIn({ id: "a1", role: "ADMIN", name: "Yasmine", remember: true });
    expect(token.remember).toBe(false);
    // Activity every 20 minutes keeps the idle limit away, not the absolute one.
    for (let i = 0; i < 8 * 3 - 1; i++) {
      vi.advanceTimersByTime(20 * 60_000);
      const next = jwt({ token, trigger: "update", session: { activityProof: signToken("activity", { uid: "a1" }, 60_000) } });
      expect(next).not.toBeNull();
    }
    expect(jwt({ token })).not.toBeNull();
    vi.advanceTimersByTime(21 * 60_000);
    expect(jwt({ token })).toBeNull();
  });

  it("administrateur : 30 minutes sans activité", () => {
    const token = signIn({ id: "a1", role: "ADMIN", name: "Yasmine" });
    vi.advanceTimersByTime(ADMIN_IDLE_MS - 60_000);
    expect(jwt({ token })).not.toBeNull();
    vi.advanceTimersByTime(2 * 60_000);
    expect(jwt({ token })).toBeNull();
  });

  it("administrateur : l'activité signée repart pour 30 minutes, une fausse activité ne compte pas", () => {
    const token = signIn({ id: "a1", role: "ADMIN" });
    vi.advanceTimersByTime(25 * 60_000);
    jwt({ token, trigger: "update", session: { activityProof: "forged.proof" } });
    jwt({ token, trigger: "update", session: { activityProof: signToken("activity", { uid: "a2" }, 60_000) } });
    vi.advanceTimersByTime(10 * 60_000);
    expect(jwt({ token })).toBeNull();

    const live = signIn({ id: "a1", role: "ADMIN" });
    vi.advanceTimersByTime(25 * 60_000);
    jwt({ token: live, trigger: "update", session: { activityProof: signToken("activity", { uid: "a1" }, 60_000) } });
    vi.advanceTimersByTime(25 * 60_000);
    expect(jwt({ token: live })).not.toBeNull();
  });

  it("administrateur : une session expirée ne se ranime pas avec une preuve d'activité", () => {
    const token = signIn({ id: "a1", role: "ADMIN" });
    vi.advanceTimersByTime(31 * 60_000);
    expect(jwt({ token, trigger: "update", session: { activityProof: signToken("activity", { uid: "a1" }, 60_000) } })).toBeNull();
  });

  it("un client n'est pas concerné par l'inactivité", () => {
    const token = signIn({ id: "u1", role: "CLIENT", remember: true });
    vi.advanceTimersByTime(3 * HOUR);
    expect(jwt({ token })).not.toBeNull();
  });

  it("la page ouverte : avertissement 2 minutes avant, fin à 30 minutes ou à 8 heures", () => {
    const t0 = Date.now();
    expect(idleState(t0 + 27 * 60_000, t0).phase).toBe("active");
    expect(idleState(t0 + 28 * 60_000, t0)).toEqual({ phase: "warning", secondsLeft: 120 });
    expect(idleState(t0 + 29 * 60_000 + 30_000, t0)).toEqual({ phase: "warning", secondsLeft: 30 });
    expect(idleState(t0 + 30 * 60_000, t0).phase).toBe("expired");
    expect(idleState(t0 + 5 * 60_000, t0 + 5 * 60_000 - 1000, t0 + 5 * 60_000).phase).toBe("expired");
  });
});

describe("second facteur dans le jeton", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-03T08:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("un administrateur commence avec le second facteur en attente, pas un client", () => {
    expect(signIn({ id: "a1", role: "ADMIN" }).mfaPending).toBe(true);
    expect(signIn({ id: "u1", role: "CLIENT" }).mfaPending).toBe(false);
  });

  it("une mise à jour de session sans preuve signée ne lève pas l'attente", () => {
    const token = signIn({ id: "a1", role: "ADMIN" });
    const next = jwt({ token, trigger: "update", session: { mfaPending: false, user: { mfaPending: false }, mfaProof: "forged.proof" } });
    expect(next?.mfaPending).toBe(true);
  });

  it("preuve signée : valable une minute, pour ce compte seulement", () => {
    const proofFor = (uid: string) => signToken("mfa", { uid }, 60_000);
    expect(jwt({ token: signIn({ id: "a1", role: "ADMIN" }), trigger: "update", session: { mfaProof: proofFor("a2") } })?.mfaPending).toBe(true);
    expect(jwt({ token: signIn({ id: "a1", role: "ADMIN" }), trigger: "update", session: { mfaProof: signToken("verify-email", { uid: "a1" }, 60_000) } })?.mfaPending).toBe(true);

    const late = proofFor("a1");
    vi.advanceTimersByTime(61_000);
    expect(jwt({ token: signIn({ id: "a1", role: "ADMIN" }), trigger: "update", session: { mfaProof: late } })?.mfaPending).toBe(true);
    expect(jwt({ token: signIn({ id: "a1", role: "ADMIN" }), trigger: "update", session: { mfaProof: proofFor("a1") } })?.mfaPending).toBe(false);
  });
});
