/**
 * Browser side of Sentry, only when SENTRY_DSN was set at build time (next.config.ts exposes it as
 * NEXT_PUBLIC_SENTRY_DSN; a DSN is public by design). The SDK is loaded on demand: without a DSN,
 * the pages carry none of it.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  void Promise.all([import("@sentry/nextjs"), import("./lib/sentry-options")]).then(([Sentry, { sentryOptions }]) => {
    Sentry.init(sentryOptions(dsn, process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT));
  });
}
