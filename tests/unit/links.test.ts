import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readToken, signToken } from "@/lib/signed-token";

// Database and mail are replaced: these tests only look at the links and their expiry.
const users = new Map<string, { id: string; email: string; passwordHash: string; emailVerified: Date | null }>();
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: async ({ where }: { where: { id: string } }) => users.get(where.id) ?? null,
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => Object.assign(users.get(where.id)!, data),
    },
  },
}));
const sent: { to: string; html: string; text: string }[] = [];
vi.mock("@/lib/mail", () => ({ sendMail: async (m: { to: string; html: string; text: string }) => (sent.push(m), { ok: true }) }));

const { createResetToken, verifyResetToken } = await import("@/lib/password-reset");
const { sendVerificationEmail, confirmEmail } = await import("@/lib/email-verification");

const HOUR = 60 * 60 * 1000;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-03T08:00:00Z"));
  users.clear();
  sent.length = 0;
  users.set("u1", { id: "u1", email: "li.na@example.cn", passwordHash: "$2a$10$hash-before", emailVerified: null });
});
afterEach(() => vi.useRealTimers());

describe("jetons signés (lib/signed-token.ts)", () => {
  it("valable jusqu'à son expiration, refusé après", () => {
    const t = signToken("test", { uid: "u1" }, 10 * 60_000);
    vi.advanceTimersByTime(10 * 60_000);
    expect(readToken("test", t)).toMatchObject({ uid: "u1" });
    vi.advanceTimersByTime(1);
    expect(readToken("test", t)).toBeNull();
  });

  it("refusé pour un autre usage, modifié ou mal formé", () => {
    const t = signToken("verify-email", { uid: "u1" }, HOUR);
    expect(readToken("mfa", t)).toBeNull();
    const [payload, mac] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ uid: "admin", exp: Date.now() + HOUR })).toString("base64url");
    expect(readToken("verify-email", `${forged}.${mac}`)).toBeNull();
    expect(readToken("verify-email", `${payload}.${mac.slice(0, -2)}xx`)).toBeNull();
    for (const junk of [undefined, null, 42, "", "abc", "a.b.c", "x".repeat(3000)]) expect(readToken("verify-email", junk)).toBeNull();
  });
});

describe("lien de réinitialisation du mot de passe : une heure, une seule utilisation", () => {
  it("valable pendant une heure", async () => {
    const token = createResetToken(users.get("u1")!);
    vi.advanceTimersByTime(HOUR - 1000);
    expect(await verifyResetToken(token)).toEqual({ id: "u1", email: "li.na@example.cn" });
    vi.advanceTimersByTime(2000);
    expect(await verifyResetToken(token)).toBeNull();
  });

  it("inutilisable dès que le mot de passe a changé", async () => {
    const token = createResetToken(users.get("u1")!);
    users.get("u1")!.passwordHash = "$2a$10$hash-after";
    expect(await verifyResetToken(token)).toBeNull();
  });
});

describe("lien de confirmation de l'adresse email : 24 heures", () => {
  const linkToken = () => {
    const m = sent.at(-1)!.text.match(/token=([A-Za-z0-9_.-]+)/);
    return decodeURIComponent(m![1]);
  };

  it("envoyé dans la langue du compte, confirme l'adresse pendant 24 heures", async () => {
    await sendVerificationEmail({ id: "u1", email: "li.na@example.cn", name: "Li Na" }, "fr");
    expect(sent.at(-1)!.to).toBe("li.na@example.cn");
    const token = linkToken();
    vi.advanceTimersByTime(24 * HOUR - 1000);
    expect(await confirmEmail(token)).toEqual({ id: "u1", email: "li.na@example.cn" });
    expect(users.get("u1")!.emailVerified).toBeInstanceOf(Date);
  });

  it("refusé après 24 heures", async () => {
    await sendVerificationEmail({ id: "u1", email: "li.na@example.cn", name: "Li Na" }, "zh");
    const token = linkToken();
    vi.advanceTimersByTime(24 * HOUR + 1000);
    expect(await confirmEmail(token)).toBeNull();
    expect(users.get("u1")!.emailVerified).toBeNull();
  });

  it("refusé si l'adresse du compte a changé depuis l'envoi", async () => {
    await sendVerificationEmail({ id: "u1", email: "li.na@example.cn", name: "Li Na" }, "en");
    users.get("u1")!.email = "autre@example.cn";
    expect(await confirmEmail(linkToken())).toBeNull();
  });
});
