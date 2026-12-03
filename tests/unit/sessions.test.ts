import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JWT } from "next-auth/jwt";
import { authConfig, ADMIN_SESSION_MS } from "@/auth.config";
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

  it("administrateur : 4 heures, même avec « Se souvenir de moi »", () => {
    expect(ADMIN_SESSION_MS).toBe(4 * HOUR);
    const token = signIn({ id: "a1", role: "ADMIN", name: "Yasmine", remember: true });
    vi.advanceTimersByTime(4 * HOUR - 60_000);
    expect(jwt({ token })).not.toBeNull();
    vi.advanceTimersByTime(2 * 60_000);
    expect(jwt({ token })).toBeNull();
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
