import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";
import { COMPANY_FIXTURE, TOTP_URL, KONNECT_URL, MOCK_URL, OUTBOX, SIMULATED_URL } from "./tests/support/constants";

/**
 * End-to-end tests (tests/e2e), on the production build, against the test database (DATABASE_URL_TEST).
 * Before: `npm run db:up` (local), then `npm run build:e2e` (build whose site address is the Konnect
 * server below: the Konnect webhook and the return from the payment page go there).
 * Three servers on the same build and database:
 *   - http://localhost:3100: demo mode, simulated payment (projet « simule »);
 *   - http://localhost:3101: demo mode, Konnect wired to the local stand-in tests/support/konnect-mock.ts (projet « konnect »);
 *   - http://localhost:3102: demo mode, admin second factor by authenticator app (ADMIN_2FA_METHOD=totp, projet « totp »).
 * Emails are written to test-results/outbox (MAIL_OUTBOX) instead of being sent.
 */
if (existsSync(".env")) process.loadEnvFile(".env");

const testDatabase = process.env.DATABASE_URL_TEST;
if (!testDatabase) throw new Error("DATABASE_URL_TEST manquante (voir .env.example)");

const serverEnv = {
  DATABASE_URL: testDatabase,
  DIRECT_URL: testDatabase,
  DEMO_MODE: "true",
  NEXT_DIST_DIR: ".next-e2e",
  ADMIN_2FA_METHOD: "email",
  ...COMPANY_FIXTURE,
  MAIL_OUTBOX: OUTBOX,
  AUTH_SECRET: process.env.AUTH_SECRET ?? "e2e-secret-e2e-secret-e2e-secret-0123456789",
  // Cloudflare's test keys: the widget always passes.
  TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
  TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
  SMTP_USER: "",
  SMTP_PASS: "",
  SENTRY_DSN: "",
  KONNECT_API_KEY: "",
  KONNECT_WALLET_ID: "",
  // Local stand-in for the AI provider (lib/ai/fake.ts). The Konnect server below has none: the features are hidden there.
  AI_PROVIDER: "fake",
  AI_API_KEY: "",
  GEMINI_API_KEY: "",
  AI_MODEL: "",
};

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  // One database, rate limits per IP: the journeys run one after the other.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    // Locally, an installed browser can be used instead of downloading Chromium (PW_CHANNEL=msedge or chrome).
    channel: process.env.PW_CHANNEL || undefined,
    locale: "fr-FR",
    // The door intro is skipped with reduced motion (as for visitors who ask for it).
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "simule", testIgnore: /(konnect|admin)\.spec\.ts/, use: { baseURL: SIMULATED_URL } },
    { name: "konnect", testMatch: /konnect\.spec\.ts/, use: { baseURL: KONNECT_URL } },
    // The authenticator-app second factor (ADMIN_2FA_METHOD=totp): the back office journey of admin.spec.ts.
    { name: "totp", testMatch: /admin\.spec\.ts/, use: { baseURL: TOTP_URL } },
  ],
  webServer: [
    { command: "npx next start -p 3102", url: `${TOTP_URL}/fr`, env: { ...serverEnv, ADMIN_2FA_METHOD: "totp" }, reuseExistingServer: !process.env.CI, timeout: 120_000 },
    { command: "npx tsx tests/support/konnect-mock.ts 3199", url: `${MOCK_URL}/__health`, reuseExistingServer: !process.env.CI },
    { command: "npx next start -p 3100", url: `${SIMULATED_URL}/fr`, env: serverEnv, reuseExistingServer: !process.env.CI, timeout: 120_000 },
    {
      command: "npx next start -p 3101",
      url: `${KONNECT_URL}/fr`,
      env: {
        ...serverEnv,
        KONNECT_API_KEY: "e2e-konnect-key",
        KONNECT_WALLET_ID: "e2e-konnect-wallet",
        KONNECT_MODE: "sandbox",
        KONNECT_API_URL: `${MOCK_URL}/api/v2`,
        // No AI there: composer and photo search must be hidden.
        // Anthropic without AI_API_KEY (an empty value would be dropped on Windows and .env would fill it back in).
        AI_PROVIDER: "anthropic",
      },
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
