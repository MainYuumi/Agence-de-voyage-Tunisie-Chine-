import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** In-memory stand-in for the two tables the code uses, so that the real limits and expiry logic run on a fake clock. */
type CodeRow = { userId: string; codeHash: string; expiresAt: Date; attempts: number; createdAt: Date };
const db = { codes: new Map<string, CodeRow>(), hits: [] as { key: string; createdAt: Date }[], mails: [] as { to: string; subject: string; text: string; html: string }[], audits: [] as { action: string; details?: unknown }[] };

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/mail", () => ({ sendMail: async (m: { to: string; subject: string; text: string; html: string }) => void db.mails.push(m) }));
vi.mock("@/lib/audit", () => ({ audit: async (_a: unknown, action: string, _t?: unknown, details?: unknown) => void db.audits.push({ action, details }) }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    adminLoginCode: {
      findUnique: async ({ where }: { where: { userId: string } }) => (db.codes.has(where.userId) ? { ...db.codes.get(where.userId)! } : null),
      upsert: async ({ where, create, update }: { where: { userId: string }; create: CodeRow; update: Partial<CodeRow> }) => {
        const row = db.codes.has(where.userId) ? { ...db.codes.get(where.userId)!, ...update } : { ...create };
        db.codes.set(where.userId, row as CodeRow);
        return row;
      },
      updateMany: async ({ where, data }: { where: { userId: string; attempts: { lt: number }; expiresAt: { gt: Date } }; data: { attempts: { increment: number } } }) => {
        const row = db.codes.get(where.userId);
        if (!row || !(row.attempts < where.attempts.lt) || !(row.expiresAt > where.expiresAt.gt)) return { count: 0 };
        row.attempts += data.attempts.increment;
        return { count: 1 };
      },
      deleteMany: async ({ where }: { where: { userId: string; codeHash?: string } }) => {
        const row = db.codes.get(where.userId);
        if (!row || (where.codeHash && row.codeHash !== where.codeHash)) return { count: 0 };
        db.codes.delete(where.userId);
        return { count: 1 };
      },
    },
    rateLimitHit: {
      count: async ({ where }: { where: { key: string; createdAt: { gt: Date } } }) => db.hits.filter((h) => h.key === where.key && h.createdAt > where.createdAt.gt).length,
      create: async ({ data }: { data: { key: string } }) => void db.hits.push({ key: data.key, createdAt: new Date() }),
      deleteMany: async () => ({ count: 0 }),
    },
  },
}));

import { OTP_MAX_ATTEMPTS, OTP_TTL_MS, checkLoginCode, generateOtp, hasActiveLoginCode, hashOtp, sendLoginCode } from "@/lib/admin-otp";

const admin = { id: "u1", email: "admin@example.tn", name: "Yasmine" };
const lastCode = () => /Code : (\d{6})/.exec(db.mails.at(-1)!.text)![1];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-05T10:00:00Z"));
  process.env.AUTH_SECRET = "k".repeat(40);
  db.codes.clear();
  db.hits.length = 0;
  db.mails.length = 0;
  db.audits.length = 0;
});
afterEach(() => vi.useRealTimers());

describe("code de connexion par email", () => {
  it("6 chiffres aléatoires, stocké haché (jamais en clair), email sobre avec durée et avertissement", async () => {
    expect(generateOtp()).toMatch(/^\d{6}$/);
    expect(await sendLoginCode(admin, "login")).toMatchObject({ ok: true });
    const code = lastCode();
    const row = db.codes.get("u1")!;
    expect(row.codeHash).toBe(hashOtp("u1", code));
    expect(JSON.stringify(row)).not.toContain(code);
    expect(row.expiresAt.getTime() - Date.now()).toBe(OTP_TTL_MS);
    const mail = db.mails[0];
    expect(mail.to).toBe("admin@example.tn");
    expect(mail.text).toContain("valable 10 minutes");
    expect(mail.text).toContain("Si ce n’est pas vous, changez votre mot de passe.");
    expect(mail.html).toContain(code);
    expect(db.audits.map((a) => a.action)).toEqual(["auth.2fa.code.sent"]);
  });

  it("valable 10 minutes (fausse horloge), puis expiré", async () => {
    await sendLoginCode(admin, "login");
    const code = lastCode();
    expect(await hasActiveLoginCode("u1")).toBe(true);
    vi.advanceTimersByTime(OTP_TTL_MS - 1000);
    expect(await hasActiveLoginCode("u1")).toBe(true);
    vi.advanceTimersByTime(2000);
    expect(await hasActiveLoginCode("u1")).toBe(false);
    expect(await checkLoginCode("u1", code)).toBe("expired");
    expect(db.codes.has("u1")).toBe(false);
  });

  it("usage unique : le bon code ne marche qu'une fois", async () => {
    await sendLoginCode(admin, "login");
    const code = lastCode();
    expect(await checkLoginCode("u1", code)).toBe("ok");
    expect(await checkLoginCode("u1", code)).toBe("expired");
  });

  it("5 essais au plus, puis le code est invalidé même si le sixième est le bon", async () => {
    await sendLoginCode(admin, "login");
    const code = lastCode();
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 1; i < OTP_MAX_ATTEMPTS; i++) expect(await checkLoginCode("u1", wrong)).toBe("invalid");
    expect(await checkLoginCode("u1", wrong)).toBe("exhausted");
    expect(await checkLoginCode("u1", code)).toBe("expired");
  });

  it("un code faux ne consomme pas le bon : il marche encore au quatrième essai", async () => {
    await sendLoginCode(admin, "login");
    const code = lastCode();
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 3; i++) await checkLoginCode("u1", wrong);
    expect(await checkLoginCode("u1", code)).toBe("ok");
  });

  it("renvoi : pas avant une minute, puis le nouveau code annule l'ancien", async () => {
    await sendLoginCode(admin, "login");
    const first = lastCode();
    expect(await sendLoginCode(admin, "resend")).toMatchObject({ ok: false, error: "tooSoon" });
    vi.advanceTimersByTime(61_000);
    expect(await sendLoginCode(admin, "resend")).toMatchObject({ ok: true });
    const second = lastCode();
    if (second !== first) expect(await checkLoginCode("u1", first)).toBe("invalid");
    expect(await checkLoginCode("u1", second)).toBe("ok");
    expect(db.audits.map((a) => a.action)).toEqual(["auth.2fa.code.sent", "auth.2fa.code.resent"]);
  });

  it("cinq envois par heure au plus, la fenêtre se libère ensuite", async () => {
    for (let i = 0; i < 5; i++) {
      expect(await sendLoginCode(admin, i ? "resend" : "login")).toMatchObject({ ok: true });
      vi.advanceTimersByTime(61_000);
    }
    expect(await sendLoginCode(admin, "resend")).toMatchObject({ ok: false, error: "rateLimited" });
    expect(db.mails).toHaveLength(5);
    vi.advanceTimersByTime(60 * 60_000);
    expect(await sendLoginCode(admin, "resend")).toMatchObject({ ok: true });
  });

  it("les codes d'un compte ne servent pas à un autre", async () => {
    await sendLoginCode(admin, "login");
    const code = lastCode();
    expect(hashOtp("u2", code)).not.toBe(hashOtp("u1", code));
    expect(await checkLoginCode("u2", code)).toBe("expired");
  });
});
