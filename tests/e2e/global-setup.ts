import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { OUTBOX } from "../support/constants";

/** Before the journeys: test database at the latest migration with the demo data, empty outbox. */
export default function globalSetup() {
  rmSync(OUTBOX, { recursive: true, force: true });
  const r = spawnSync("npx", ["tsx", "scripts/test-db.ts"], { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) throw new Error("npm run db:test:reset a échoué");
}
