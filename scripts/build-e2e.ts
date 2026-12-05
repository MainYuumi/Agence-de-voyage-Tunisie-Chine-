import "./load-env";
import { spawnSync } from "node:child_process";
import { COMPANY_FIXTURE, KONNECT_URL } from "../tests/support/constants";

/**
 * `npm run build:e2e`: production build for the end-to-end tests (playwright.config.ts). The site address,
 * written into the build, is the test server wired to Konnect: the webhook URL sent to Konnect and the
 * return from the payment page point to it. Demo mode, test database. Afterwards, `npm run build` again
 * before `npm start` with the usual configuration.
 */
const env = {
  ...process.env,
  NEXT_PUBLIC_SITE_URL: KONNECT_URL,
  DEMO_MODE: "true",
  ...COMPANY_FIXTURE,
  DATABASE_URL: process.env.DATABASE_URL_TEST ?? process.env.DATABASE_URL,
  DIRECT_URL: process.env.DATABASE_URL_TEST ?? process.env.DIRECT_URL,
  SENTRY_DSN: "",
};
const r = spawnSync("npx", ["next", "build"], { env, stdio: "inherit", shell: process.platform === "win32" });
process.exit(r.status ?? 1);
