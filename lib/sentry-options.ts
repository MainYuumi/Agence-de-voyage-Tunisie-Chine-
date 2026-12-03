/**
 * Sentry (error tracking), active only when SENTRY_DSN is set. Shared by the server
 * (instrumentation.ts) and the browser (instrumentation-client.ts). No import of the SDK here:
 * without a DSN, nothing of Sentry is loaded.
 *
 * Personal data: no IP address, cookie, header or form body is sent (sendDefaultPii: false, scrubbing
 * below), and query strings are removed from every URL (they can hold one-time tokens: email
 * confirmation, password reset, Konnect payment reference). No performance tracing.
 */

type Url = string | undefined;
const stripQuery = (url: Url) => (typeof url === "string" ? url.split(/[?#]/)[0] : url);

type ScrubbableEvent = {
  request?: { url?: string; query_string?: unknown; cookies?: unknown; headers?: unknown; data?: unknown };
  user?: unknown;
  breadcrumbs?: { data?: Record<string, unknown> }[];
};

export function scrubEvent<E extends ScrubbableEvent>(event: E): E {
  if (event.request) {
    event.request.url = stripQuery(event.request.url);
    delete event.request.query_string;
    delete event.request.cookies;
    delete event.request.headers;
    delete event.request.data;
  }
  delete event.user;
  for (const crumb of event.breadcrumbs ?? []) {
    if (!crumb.data) continue;
    for (const key of ["url", "to", "from"]) if (typeof crumb.data[key] === "string") crumb.data[key] = stripQuery(crumb.data[key] as string);
  }
  return event;
}

export function sentryOptions(dsn: string, environment?: string) {
  return {
    dsn,
    environment: environment || "production",
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend: scrubEvent,
    beforeBreadcrumb: <B extends { data?: Record<string, unknown> }>(crumb: B) => {
      if (crumb.data) for (const key of ["url", "to", "from"]) if (typeof crumb.data[key] === "string") crumb.data[key] = stripQuery(crumb.data[key] as string);
      return crumb;
    },
  };
}

/** Origin the browser sends events to (added to the CSP connect-src), or null. */
export function sentryOrigin(dsn: string | undefined): string | null {
  if (!dsn) return null;
  try {
    return new URL(dsn).origin;
  } catch {
    return null;
  }
}
