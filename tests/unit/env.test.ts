import { describe, expect, it } from "vitest";
import { aiEnabled, aiSettings } from "@/lib/ai/config";
import { admin2faMethod, checkEnv, konnectSettings } from "@/lib/env";

/** A complete production configuration (test mode off). */
const prod = {
  NODE_ENV: "production",
  DEMO_MODE: "false",
  DATABASE_URL: "postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/neondb?sslmode=require",
  DIRECT_URL: "postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/neondb?sslmode=require",
  AUTH_SECRET: "k".repeat(44),
  NEXT_PUBLIC_SITE_URL: "https://jasmin-secret.vercel.app",
  SMTP_USER: "agence@gmail.com",
  SMTP_PASS: "app-password",
  AGENCY_INBOX: "agence@gmail.com",
  TURNSTILE_SITE_KEY: "0x4AAAAAAA",
  TURNSTILE_SECRET_KEY: "0x4AAAAAAB",
  TOTP_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString("base64"),
  KONNECT_API_KEY: "key",
  KONNECT_WALLET_ID: "wallet",
  COMPANY_NAME: "Société X",
  COMPANY_ADDRESS: "1 rue des Jasmins, 5000 Monastir",
  COMPANY_PHONE: "+216 00 000 000",
  RNE: "R-1",
  MATRICULE_FISCAL: "M-1",
  LICENCE_ONTT: "L-1",
  INPDP_DECLARATION: "I-1",
} as NodeJS.ProcessEnv;

const names = (env: NodeJS.ProcessEnv) => checkEnv(env).problems.map((p) => p.name).sort();

describe("validation des variables d'environnement", () => {
  it("configuration de production complète : aucun problème", () => {
    expect(names(prod)).toEqual([]);
  });

  it("secrets faibles ou manquants refusés en production", () => {
    expect(names({ ...prod, AUTH_SECRET: "change-me" })).toContain("AUTH_SECRET");
    expect(names({ ...prod, TOTP_ENCRYPTION_KEY: "" })).toContain("TOTP_ENCRYPTION_KEY");
    expect(names({ ...prod, TOTP_ENCRYPTION_KEY: "trop-court" })).toContain("TOTP_ENCRYPTION_KEY");
  });

  it("production : adresse https publique, base distante, vraies clés Turnstile, SMTP", () => {
    expect(names({ ...prod, NEXT_PUBLIC_SITE_URL: "http://jasmin.example" })).toContain("NEXT_PUBLIC_SITE_URL");
    expect(names({ ...prod, DATABASE_URL: "postgresql://jasmin:jasmin@localhost:5433/jasmin_dev" })).toContain("DATABASE_URL");
    expect(names({ ...prod, TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA" })).toContain("TURNSTILE_SECRET_KEY");
    expect(names({ ...prod, SMTP_PASS: "" })).toContain("SMTP_PASS");
  });

  it("Konnect : facultatif en production (réservation fermée, devis), les deux clés ensemble, mode sandbox ou production", () => {
    expect(names({ ...prod, KONNECT_API_KEY: "", KONNECT_WALLET_ID: "" })).toEqual([]);
    expect(names({ ...prod, KONNECT_API_KEY: "", KONNECT_WALLET_ID: "", KONNECT_MODE: "production" })).toEqual([]);
    expect(names({ ...prod, KONNECT_API_KEY: "" })).toEqual(["KONNECT_API_KEY"]);
    expect(names({ ...prod, KONNECT_WALLET_ID: "" })).toEqual(["KONNECT_WALLET_ID"]);
    expect(names({ ...prod, KONNECT_MODE: "live" })).toEqual(["KONNECT_MODE"]);
    expect(names({ ...prod, KONNECT_API_URL: "http://localhost:3199/api/v2" })).toEqual(["KONNECT_API_URL"]);
  });

  const LEGAL_IDS = ["INPDP_DECLARATION", "LICENCE_ONTT", "MATRICULE_FISCAL", "RNE"];
  const noIds = { ...prod, RNE: "", MATRICULE_FISCAL: "", LICENCE_ONTT: "", INPDP_DECLARATION: "" } as NodeJS.ProcessEnv;

  it("Konnect sandbox : la production passe sans RNE, matricule fiscal, licence ONTT ni INPDP", () => {
    expect(names(noIds)).toEqual([]);
    expect(names({ ...noIds, KONNECT_MODE: "sandbox" })).toEqual([]);
  });

  it("KONNECT_MODE=production : les quatre identifiants sont obligatoires", () => {
    expect(names({ ...noIds, KONNECT_MODE: "production" })).toEqual(LEGAL_IDS);
    for (const name of LEGAL_IDS) expect(names({ ...prod, KONNECT_MODE: "production", [name]: " " })).toEqual([name]);
    expect(names({ ...prod, KONNECT_MODE: "production" })).toEqual([]);
  });

  it("identité de l'entreprise : nom, adresse et téléphone restent obligatoires dans les deux modes", () => {
    for (const mode of ["sandbox", "production"]) {
      for (const name of ["COMPANY_NAME", "COMPANY_ADDRESS", "COMPANY_PHONE"]) {
        expect(names({ ...prod, KONNECT_MODE: mode, [name]: "" })).toEqual([name]);
        expect(names({ ...prod, KONNECT_MODE: mode, [name]: "   " })).toEqual([name]);
      }
    }
    // Optional values: coordinates go together.
    expect(names({ ...prod, COMPANY_LAT: "35.77" })).toEqual(["COMPANY_LNG"]);
    expect(names({ ...prod, COMPANY_LAT: "35.77", COMPANY_LNG: "10.82", COMPANY_WECHAT: "id" })).toEqual([]);
  });

  it("DEMO_MODE=true refusé sur le déploiement Vercel de production", () => {
    expect(names({ ...prod, DEMO_MODE: "true", VERCEL_ENV: "production" } as NodeJS.ProcessEnv)).toEqual(["DEMO_MODE"]);
    expect(names({ ...prod, DEMO_MODE: "true", VERCEL_ENV: "preview" } as NodeJS.ProcessEnv)).toEqual([]);
  });

  it("ADMIN_2FA_METHOD : email par défaut, totp possible, autre valeur refusée", () => {
    expect(admin2faMethod({} as unknown as NodeJS.ProcessEnv)).toBe("email");
    expect(admin2faMethod({ ADMIN_2FA_METHOD: "" } as unknown as NodeJS.ProcessEnv)).toBe("email");
    expect(admin2faMethod({ ADMIN_2FA_METHOD: "email" } as unknown as NodeJS.ProcessEnv)).toBe("email");
    expect(admin2faMethod({ ADMIN_2FA_METHOD: "TOTP" } as unknown as NodeJS.ProcessEnv)).toBe("totp");
    expect(names({ ...prod, ADMIN_2FA_METHOD: "totp" })).toEqual([]);
    expect(names({ ...prod, ADMIN_2FA_METHOD: "sms" })).toEqual(["ADMIN_2FA_METHOD"]);
  });

  it("hors production (développement) : l'identité n'est pas exigée", () => {
    expect(names({ ...prod, NODE_ENV: "development", COMPANY_NAME: "", RNE: "" })).toEqual([]);
  });

  it("DEMO_MODE n'est jamais déduit de l'adresse : vide = coupé, même sur localhost", () => {
    const local = { ...prod, NODE_ENV: "development", NEXT_PUBLIC_SITE_URL: "http://localhost:3000", DEMO_MODE: "" } as NodeJS.ProcessEnv;
    expect(checkEnv(local).env?.demoMode).toBe(false);
    expect(checkEnv({ ...local, DEMO_MODE: "true" } as NodeJS.ProcessEnv).env?.demoMode).toBe(true);
  });

  it("mode démo : paiement simulé sans clés, outils de test permis", () => {
    const demo = { ...prod, DEMO_MODE: "true", KONNECT_API_KEY: "", KONNECT_WALLET_ID: "", MAIL_OUTBOX: "test-results/outbox" };
    expect(names(demo)).toEqual([]);
    expect(names({ ...prod, MAIL_OUTBOX: "x" })).toEqual(["MAIL_OUTBOX"]);
  });

  it("Sentry : facultatif, DSN valide s'il est renseigné", () => {
    expect(names({ ...prod, SENTRY_DSN: "https://abc@o1.ingest.de.sentry.io/2" })).toEqual([]);
    expect(names({ ...prod, SENTRY_DSN: "pas-une-url" })).toEqual(["SENTRY_DSN"]);
  });

  it("adresse de l'API Konnect selon le mode", () => {
    const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;
    expect(konnectSettings(env({ KONNECT_API_KEY: "k", KONNECT_WALLET_ID: "w" }))?.apiUrl).toBe("https://api.sandbox.konnect.network/api/v2");
    expect(konnectSettings(env({ KONNECT_API_KEY: "k", KONNECT_WALLET_ID: "w", KONNECT_MODE: "production" }))?.apiUrl).toBe("https://api.konnect.network/api/v2");
    expect(konnectSettings(env({}))).toBeNull();
  });
});

describe("IA générative (lib/ai)", () => {
  it("facultative : sans AI_API_KEY, aucune erreur et les fonctions sont masquées", () => {
    expect(names(prod)).toEqual([]);
    expect(aiEnabled({} as unknown as NodeJS.ProcessEnv)).toBe(false);
    expect(aiSettings({ AI_PROVIDER: "anthropic" } as unknown as NodeJS.ProcessEnv)).toBeNull();
  });
  it("fournisseur, modèle et adresse par défaut", () => {
    expect(aiSettings({ AI_API_KEY: "k" } as unknown as NodeJS.ProcessEnv)).toEqual({ provider: "anthropic", apiKey: "k", model: "claude-sonnet-5-5", baseUrl: "https://api.anthropic.com" });
    expect(aiSettings({ AI_PROVIDER: "openai", AI_API_KEY: "k", AI_BASE_URL: "https://llm.example/v1/" } as unknown as NodeJS.ProcessEnv)).toMatchObject({ provider: "openai", model: "gpt-4o-mini", baseUrl: "https://llm.example/v1" });
    expect(aiEnabled({ AI_PROVIDER: "fake" } as unknown as NodeJS.ProcessEnv)).toBe(true);
  });
  it("Gemini : GEMINI_API_KEY d'abord, AI_API_KEY en repli, modèle Flash par défaut, adresse de l'API Google", () => {
    const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;
    expect(aiSettings(env({ AI_PROVIDER: "gemini", GEMINI_API_KEY: "g", AI_API_KEY: "a" }))).toEqual({
      provider: "gemini",
      apiKey: "g",
      model: "gemini-3.1-flash-lite",
      baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    });
    expect(aiSettings(env({ AI_PROVIDER: "gemini", AI_API_KEY: "a", AI_MODEL: "gemini-3.6-flash" }))).toMatchObject({ apiKey: "a", model: "gemini-3.6-flash" });
    expect(aiSettings(env({ AI_PROVIDER: "gemini" }))).toBeNull();
    // The Gemini key does not serve the other providers.
    expect(aiSettings(env({ AI_PROVIDER: "openai", GEMINI_API_KEY: "g" }))).toBeNull();
  });
  it("valeurs refusées : fournisseur inconnu, faux fournisseur en production hors démo, adresse non https", () => {
    expect(names({ ...prod, AI_PROVIDER: "mistral" })).toContain("AI_PROVIDER");
    expect(names({ ...prod, AI_PROVIDER: "gemini", GEMINI_API_KEY: "k" })).toEqual([]);
    expect(names({ ...prod, AI_PROVIDER: "fake" })).toContain("AI_PROVIDER");
    expect(names({ ...prod, AI_API_KEY: "k", AI_BASE_URL: "http://llm.example" })).toContain("AI_BASE_URL");
    expect(names({ ...prod, AI_API_KEY: "k", AI_PROVIDER: "openai", AI_BASE_URL: "https://llm.example/v1" })).toEqual([]);
  });
});
