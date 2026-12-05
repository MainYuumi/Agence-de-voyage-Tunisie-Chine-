import { z } from "zod";
import { COMPANY_LEGAL_IDS, missingCompany } from "./company";
import { isLocalUrl, resolveDemoMode } from "./demo-mode";

/**
 * Environment variables, checked once when the server starts (instrumentation.ts)
 * and when `next build` runs (next.config.ts). In production, a
 * missing or placeholder secret stops the application instead of letting it run
 * half configured. No Next.js or server-only import: the seed and scripts use it too.
 */

/** Cloudflare's documented test keys (1x… always passes, 2x… always fails, 3x… forces an interaction). */
const TURNSTILE_TEST_KEYS = /^[123]x0{10,}/;

const PLACEHOLDERS = new Set(["change-me", "changeme", "secret", "xxx"]);

const optional = z
  .string()
  .optional()
  .transform((v) => (v?.trim() ? v.trim() : undefined));

const postgresUrl = z
  .string({ error: "manquante" })
  .regex(/^postgres(ql)?:\/\//, "URL PostgreSQL attendue (postgresql://…)");

const baseSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: postgresUrl,
  // Neon: direct (non-pooled) connection, used by `prisma migrate`. Locally, the same URL as DATABASE_URL.
  DIRECT_URL: postgresUrl,
  AUTH_SECRET: z.string({ error: "manquante" }).min(1, "manquante"),
  NEXT_PUBLIC_SITE_URL: z.string().url("doit être une URL complète (https://…)").default("http://localhost:3000"),
  DEMO_MODE: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["true", "false"], { message: "doit valoir true, false ou rester vide (vide = coupé)" }).optional()),
  AUTH_TRUST_HOST: optional,
  // Admin second factor: "email" (default, 6-digit code sent by email) or "totp" (authenticator app). The unused one stays off.
  ADMIN_2FA_METHOD: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["email", "totp"], { message: "doit valoir email ou totp" }).optional()),
  // Outgoing mail (Gmail SMTP). Without SMTP_USER (development): emails are not sent, the failure is logged.
  SMTP_HOST: optional,
  SMTP_PORT: optional.pipe(z.string().regex(/^\d+$/, "nombre attendu (465 ou 587)").optional()),
  SMTP_USER: optional,
  SMTP_PASS: optional,
  MAIL_FROM: optional,
  AGENCY_INBOX: optional.pipe(z.string().email("adresse email attendue").optional()),
  // Cloudflare Turnstile. Empty: Cloudflare's test keys (always pass), refused in production.
  TURNSTILE_SITE_KEY: optional,
  TURNSTILE_SECRET_KEY: optional,
  // Encrypts the admins' TOTP secrets (32 random bytes in base64). Empty: derived from AUTH_SECRET (test mode only).
  TOTP_ENCRYPTION_KEY: optional.pipe(
    z
      .string()
      .refine((v) => Buffer.from(v, "base64").length === 32, "32 octets en base64 attendus (voir .env.example)")
      .optional(),
  ),
  // Error tracking (Sentry, free plan): empty = off. The DSN of the Sentry project (Settings > Client Keys).
  SENTRY_DSN: optional.pipe(z.string().url("DSN Sentry attendu (https://…@….ingest.sentry.io/…)").optional()),
  SENTRY_ENVIRONMENT: optional,
  // Automated tests: emails written as JSON files in this folder instead of being sent (test mode only).
  MAIL_OUTBOX: optional,
  // Konnect payment gateway (lib/konnect.ts). Both required in production.
  KONNECT_API_KEY: optional,
  KONNECT_WALLET_ID: optional,
  KONNECT_MODE: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["sandbox", "production"], { message: "doit valoir sandbox ou production" }).default("sandbox")),
  // Generative AI (trip composer, photo search; lib/ai). No AI_API_KEY: those features are hidden. `fake`: local stand-in
  // for the automated tests, refused in production.
  AI_PROVIDER: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["anthropic", "openai", "gemini", "fake"], { message: "doit valoir anthropic, openai, gemini ou fake" }).optional()),
  AI_API_KEY: optional,
  // Gemini (Google AI Studio, free tier): used instead of AI_API_KEY when AI_PROVIDER=gemini.
  GEMINI_API_KEY: optional,
  AI_MODEL: optional,
  AI_BASE_URL: optional.pipe(z.string().url("URL attendue (https://…)").optional()),
  // Company identity (lib/company.ts): required in production, never invented.
  COMPANY_NAME: optional,
  COMPANY_ADDRESS: optional,
  COMPANY_PHONE: optional,
  COMPANY_EMAIL: optional.pipe(z.string().email("adresse email attendue").optional()),
  COMPANY_WECHAT: optional,
  COMPANY_LAT: optional.pipe(z.string().regex(/^-?\d+(\.\d+)?$/, "nombre attendu (35.7770)").optional()),
  COMPANY_LNG: optional.pipe(z.string().regex(/^-?\d+(\.\d+)?$/, "nombre attendu (10.8262)").optional()),
  RNE: optional,
  MATRICULE_FISCAL: optional,
  LICENCE_ONTT: optional,
  INPDP_DECLARATION: optional,
  // Tests only: another API address (a local stand-in for Konnect). Refused in production.
  KONNECT_API_URL: optional.pipe(z.string().url("URL attendue").optional()),
});

export type Env = z.infer<typeof baseSchema> & { demoMode: boolean; production: boolean };

type Problem = { name: string; message: string };

/** Every problem at once, so that a deployment is fixed in one pass. */
export function checkEnv(source: NodeJS.ProcessEnv = process.env): { env?: Env; problems: Problem[] } {
  const parsed = baseSchema.safeParse(source);
  if (!parsed.success) {
    return { problems: parsed.error.issues.map((i) => ({ name: String(i.path[0]), message: i.message })) };
  }
  const data = parsed.data;
  const production = data.NODE_ENV === "production";
  const demoMode = resolveDemoMode(data.DEMO_MODE);
  const problems: Problem[] = [];

  // Test mode switches off every production check: never on the live Vercel deployment.
  if (demoMode && source.VERCEL_ENV === "production") {
    problems.push({ name: "DEMO_MODE", message: "réservé aux tests automatisés : à retirer du déploiement de production" });
  }

  if (production) {
    // Sessions and password-reset links are signed with this secret: it must be long and random.
    if (data.AUTH_SECRET.length < 32 || PLACEHOLDERS.has(data.AUTH_SECRET.toLowerCase())) {
      problems.push({ name: "AUTH_SECRET", message: "32 caractères aléatoires au moins en production (voir README)" });
    }
  }

  if (production && !demoMode) {
    const url = data.NEXT_PUBLIC_SITE_URL;
    if (isLocalUrl(url) || !url.startsWith("https://")) {
      problems.push({ name: "NEXT_PUBLIC_SITE_URL", message: "adresse publique en https:// attendue en production" });
    }
    for (const name of ["DATABASE_URL", "DIRECT_URL"] as const) {
      if (/@(localhost|127\.0\.0\.1)[:/]/.test(data[name])) problems.push({ name, message: "base locale refusée en production" });
    }
    if (!data.TOTP_ENCRYPTION_KEY) problems.push({ name: "TOTP_ENCRYPTION_KEY", message: "obligatoire en production (secrets de double authentification)" });
    for (const name of ["TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"] as const) {
      const v = data[name];
      if (!v || TURNSTILE_TEST_KEYS.test(v)) problems.push({ name, message: "vraie clé Cloudflare Turnstile attendue en production" });
    }
  }

  // Company identity for the legal pages: name, address and phone are required in production (outside the automated
  // tests). RNE, matricule fiscal, ONTT licence and INPDP reference are required only with KONNECT_MODE=production:
  // the Konnect sandbox takes no real money, so the site may be put online (and shown) without them.
  if (production && !demoMode) {
    const legalIds = data.KONNECT_MODE === "production";
    for (const name of missingCompany(source, legalIds)) {
      const ids = COMPANY_LEGAL_IDS.some(([n]) => n === name);
      problems.push({
        name,
        message: ids
          ? "obligatoire avec KONNECT_MODE=production (on n'encaisse pas d'argent réel sans), aucune valeur n'est inventée"
          : "obligatoire en production (mentions légales et CGV), aucune valeur n'est inventée",
      });
    }
  }
  if (Boolean(data.COMPANY_LAT) !== Boolean(data.COMPANY_LNG)) problems.push({ name: data.COMPANY_LAT ? "COMPANY_LNG" : "COMPANY_LAT", message: "COMPANY_LAT et COMPANY_LNG vont ensemble" });

  // Real emails: required in production outside test mode.
  if (production && !demoMode) {
    for (const name of ["SMTP_USER", "SMTP_PASS", "AGENCY_INBOX"] as const) {
      if (!data[name]) problems.push({ name, message: "obligatoire en production (emails réels)" });
    }
  }
  if (data.SMTP_USER && !data.SMTP_PASS) {
    problems.push({ name: "SMTP_PASS", message: "obligatoire quand SMTP_USER est renseigné" });
  }

  // Payments: Konnect in production; the stand-in checkout only exists in test mode (DEMO_MODE=true).
  if (Boolean(data.KONNECT_API_KEY) !== Boolean(data.KONNECT_WALLET_ID)) {
    const name = data.KONNECT_API_KEY ? "KONNECT_WALLET_ID" : "KONNECT_API_KEY";
    problems.push({ name, message: "KONNECT_API_KEY et KONNECT_WALLET_ID vont ensemble" });
  } else if (production && !demoMode && !data.KONNECT_API_KEY) {
    for (const name of ["KONNECT_API_KEY", "KONNECT_WALLET_ID"] as const) problems.push({ name, message: "obligatoire en production (paiement Konnect, seul moyen de paiement)" });
  }
  if (production && !demoMode && data.AI_PROVIDER === "fake") problems.push({ name: "AI_PROVIDER", message: "« fake » est réservé aux tests automatisés" });
  if (data.AI_BASE_URL && production && !data.AI_BASE_URL.startsWith("https://")) problems.push({ name: "AI_BASE_URL", message: "adresse en https:// attendue en production" });
  if (production && !demoMode && data.MAIL_OUTBOX) problems.push({ name: "MAIL_OUTBOX", message: "réservée aux tests automatisés, à laisser vide" });
  if (production && !demoMode && data.KONNECT_API_URL) problems.push({ name: "KONNECT_API_URL", message: "réservée aux tests automatisés, à laisser vide" });

  return { env: { ...data, demoMode, production }, problems };
}

/** Throws with the list of problems; used where the application must refuse to start. */
export function assertEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const { env, problems } = checkEnv(source);
  if (!env || problems.length) {
    const lines = problems.map((p) => `  - ${p.name} : ${p.message}`).join("\n");
    throw new Error(`Configuration invalide, l'application ne démarre pas :\n${lines}\nVoir .env.example et le README.`);
  }
  return env;
}

/** Turnstile keys: the configured ones, or Cloudflare's test keys that always pass. */
export function turnstileKeys(source: NodeJS.ProcessEnv = process.env) {
  return {
    siteKey: source.TURNSTILE_SITE_KEY?.trim() || "1x00000000000000000000AA",
    secretKey: source.TURNSTILE_SECRET_KEY?.trim() || "1x0000000000000000000000000000000AA",
  };
}

/**
 * Konnect settings, or null when the keys are absent (none: stand-in payment in test mode only).
 * API addresses from docs.konnect.network (Environments).
 */
export function konnectSettings(source: NodeJS.ProcessEnv = process.env) {
  const apiKey = source.KONNECT_API_KEY?.trim();
  const walletId = source.KONNECT_WALLET_ID?.trim();
  if (!apiKey || !walletId) return null;
  const mode = source.KONNECT_MODE?.trim() === "production" ? "production" : "sandbox";
  const apiUrl = (
    source.KONNECT_API_URL?.trim() || (mode === "production" ? "https://api.konnect.network/api/v2" : "https://api.sandbox.konnect.network/api/v2")
  ).replace(/\/$/, "");
  return { apiKey, walletId, mode, apiUrl } as const;
}

/** Admin second factor in use: "email" unless ADMIN_2FA_METHOD says "totp". */
export function admin2faMethod(source: NodeJS.ProcessEnv = process.env): "email" | "totp" {
  return source.ADMIN_2FA_METHOD?.trim().toLowerCase() === "totp" ? "totp" : "email";
}

/** Mail settings with their defaults (Gmail over SSL). `smtp` is null when Ethereal stands in. */
export function mailSettings(source: NodeJS.ProcessEnv = process.env) {
  const user = source.SMTP_USER?.trim();
  const port = Number(source.SMTP_PORT?.trim() || 465);
  return {
    smtp: user ? { host: source.SMTP_HOST?.trim() || "smtp.gmail.com", port, secure: port === 465, user, pass: source.SMTP_PASS ?? "" } : null,
    from: source.MAIL_FROM?.trim() || (user ? `"Jasmin Secret" <${user}>` : '"Jasmin Secret" <noreply@localhost>'),
    agencyInbox: source.AGENCY_INBOX?.trim() || user || "noreply@localhost",
  };
}
