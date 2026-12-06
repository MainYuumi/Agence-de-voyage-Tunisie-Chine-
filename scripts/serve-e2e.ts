// Starts the e2e production build (.next-e2e) on a port with the fake AI and the test database, for manual captures.
// Usage: npx tsx scripts/serve-e2e.ts [port]
import "./load-env";
import { spawn } from "node:child_process";
import { COMPANY_FIXTURE } from "../tests/support/constants";

const port = process.argv[2] ?? "3100";
const db = process.env.DATABASE_URL_TEST;
if (!db) throw new Error("DATABASE_URL_TEST manquante");
spawn("npx", ["next", "start", "-p", port], {
  stdio: "inherit",
  shell: true,
  env: {
    ...process.env,
    ...COMPANY_FIXTURE,
    DATABASE_URL: db,
    DIRECT_URL: db,
    DEMO_MODE: "true",
    NEXT_DIST_DIR: ".next-e2e",
    ADMIN_2FA_METHOD: "email",
    AUTH_SECRET: process.env.AUTH_SECRET ?? "e2e-secret-e2e-secret-e2e-secret-0123456789",
    TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
    TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
    SMTP_USER: "",
    SMTP_PASS: "",
    SENTRY_DSN: "",
    KONNECT_API_KEY: "",
    KONNECT_WALLET_ID: "",
    AI_PROVIDER: "fake",
    AI_API_KEY: "",
    GEMINI_API_KEY: "",
    AI_MODEL: "",
  },
});
