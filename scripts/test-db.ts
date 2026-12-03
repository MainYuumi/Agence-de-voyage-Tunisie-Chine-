import "./load-env";
import { spawnSync } from "node:child_process";

/**
 * `npm run db:test:reset`: brings the test database (DATABASE_URL_TEST, jasmin_test in Docker) up to
 * the latest migration, then refills it with the demo data (the demo seed empties every table first).
 * The development database is not touched.
 */
const url = process.env.DATABASE_URL_TEST;
if (!url) {
  console.error("DATABASE_URL_TEST manquante (voir .env.example).");
  process.exit(1);
}
if (url === process.env.DATABASE_URL) {
  console.error("DATABASE_URL_TEST doit désigner une autre base que DATABASE_URL.");
  process.exit(1);
}

const env = { ...process.env, DATABASE_URL: url, DIRECT_URL: url, DEMO_MODE: "true" };
const run = (args: string[]) => {
  const r = spawnSync("npx", ["prisma", ...args], { env, stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run(["migrate", "deploy"]);
run(["db", "seed"]);
