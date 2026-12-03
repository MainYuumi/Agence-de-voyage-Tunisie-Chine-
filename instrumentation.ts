import type { Instrumentation } from "next";

/** Runs once when the server starts: a misconfigured production server stops here. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { assertEnv } = await import("./lib/env");
  const env = assertEnv();
  console.log(`[env] OK · ${env.production ? "production" : "développement"} · mode démo ${env.demoMode ? "actif" : "coupé"}`);

  // Error tracking, only when SENTRY_DSN is set (lib/sentry-options.ts).
  if (env.SENTRY_DSN) {
    const [Sentry, { sentryOptions }] = await Promise.all([import("@sentry/nextjs"), import("./lib/sentry-options")]);
    Sentry.init(sentryOptions(env.SENTRY_DSN, env.SENTRY_ENVIRONMENT));
    console.log("[sentry] suivi des erreurs actif");
  }
}

/** Errors thrown while rendering a page, a route handler or a server action. */
export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (!process.env.SENTRY_DSN || process.env.NEXT_RUNTIME !== "nodejs") return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.captureRequestError(...args);
};
