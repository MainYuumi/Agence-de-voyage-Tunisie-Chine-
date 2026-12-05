import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import createNextIntlPlugin from "next-intl/plugin";
import { assertEnv } from "./lib/env";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/**
 * Security headers on every response (pages, API, files). The Content-Security-Policy is set by
 * middleware.ts, which needs a new nonce per request. HSTS only in production: on localhost it
 * would pin http://localhost to https in the browser.
 */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=(), browsing-topics=()",
  },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Sentry in the browser (instrumentation-client.ts): a DSN is public by design; empty = off.
  env: { NEXT_PUBLIC_SENTRY_DSN: process.env.SENTRY_DSN ?? "", NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env.SENTRY_ENVIRONMENT ?? "" },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // `next dev` and `next build`/`next start` must not share a build folder:
  // when they do, each overwrites the other's assets (the production server then
  // serves pages without their stylesheet), and every build wipes the dev cache.
  // NEXT_DIST_DIR: the end-to-end build lives in its own folder, so that `npm run build` elsewhere cannot overwrite it.
  distDir: process.env.NEXT_DIST_DIR || (process.env.NODE_ENV === "development" ? ".next-dev" : ".next"),
  // Keep the production build from tracing through the (large) dev build folder.
  outputFileTracingExcludes: { "*": [".next-dev/**/*"] },
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
};

// A deployment with a missing secret fails at build time, before it goes live
// (instrumentation.ts checks again when the server starts).
export default function config(phase: string): NextConfig {
  // `next lint` also loads this file in the build phase: it needs no real configuration.
  if (phase === PHASE_PRODUCTION_BUILD && process.env.npm_lifecycle_event !== "lint") assertEnv({ ...process.env, NODE_ENV: "production" });
  return withNextIntl(nextConfig);
}
