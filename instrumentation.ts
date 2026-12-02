/** Runs once when the server starts: a misconfigured production server stops here. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { assertEnv } = await import("./lib/env");
  const env = assertEnv();
  console.log(`[env] OK · ${env.production ? "production" : "développement"} · mode démo ${env.demoMode ? "actif" : "coupé"}`);
}
