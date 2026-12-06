import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";
import { COMPANY_FIXTURE, KONNECT_URL, MOCK_URL, OUTBOX, SIMULATED_URL } from "../../../tests/support/constants";

/** Captures for the report (docs/rapport/build/shots-local.spec.ts): the production build served locally with the demo data. */
if (existsSync(".env")) process.loadEnvFile(".env");
const testDatabase = process.env.DATABASE_URL_TEST!;
const serverEnv = {
  DATABASE_URL: testDatabase, DIRECT_URL: testDatabase, DEMO_MODE: "true", NEXT_DIST_DIR: ".next-e2e", ADMIN_2FA_METHOD: "email",
  ...COMPANY_FIXTURE, COMPANY_NAME: "Jasmin Secret", COMPANY_ADDRESS: "Avenue Habib Bourguiba, 5000 Monastir, Tunisie",
  MAIL_OUTBOX: OUTBOX, AUTH_SECRET: process.env.AUTH_SECRET ?? "e2e-secret-e2e-secret-e2e-secret-0123456789",
  TURNSTILE_SITE_KEY: "1x00000000000000000000AA", TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
  SMTP_USER: "", SMTP_PASS: "", SENTRY_DSN: "", KONNECT_API_KEY: "", KONNECT_WALLET_ID: "",
  AI_PROVIDER: "fake", AI_API_KEY: "", GEMINI_API_KEY: "", AI_MODEL: "",
};
export default defineConfig({
  testDir: ".",
  testMatch: /shots-local\.spec\.ts/,
  globalSetup: "../../../tests/e2e/global-setup.ts",
  workers: 1,
  timeout: 600_000,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL || undefined, locale: "fr-FR", reducedMotion: "reduce", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, baseURL: SIMULATED_URL },
  webServer: [
    { command: "npx tsx tests/support/konnect-mock.ts 3199", url: `${MOCK_URL}/__health`, reuseExistingServer: true, cwd: "../../.." },
    { command: "npx next start -p 3100", url: `${SIMULATED_URL}/fr`, env: serverEnv, reuseExistingServer: true, timeout: 120_000, cwd: "../../.." },
    { command: "npx next start -p 3101", url: `${KONNECT_URL}/fr`, env: { ...serverEnv, KONNECT_API_KEY: "e2e-konnect-key", KONNECT_WALLET_ID: "e2e-konnect-wallet", KONNECT_API_URL: `${MOCK_URL}/api/v2`, AI_PROVIDER: "anthropic", KONNECT_MODE: "sandbox", NEXT_PUBLIC_SITE_URL: KONNECT_URL }, reuseExistingServer: true, timeout: 120_000, cwd: "../../.." },
  ],
});
