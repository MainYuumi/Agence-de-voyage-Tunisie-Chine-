/**
 * An error caught by an error boundary in the browser, sent to Sentry when it is configured.
 * Errors from server rendering carry a `digest` and are already reported by the server
 * (instrumentation.ts, onRequestError): they are not sent twice.
 */
export function reportClientError(error: Error & { digest?: string }) {
  if (error.digest || !process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  void import("@sentry/nextjs").then((Sentry) => Sentry.captureException(error));
}
