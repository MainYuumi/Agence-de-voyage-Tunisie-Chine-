import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // `next dev` and `next build`/`next start` must not share a build folder:
  // when they do, each overwrites the other's assets (the production server then
  // serves pages without their stylesheet), and every build wipes the dev cache.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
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

export default withNextIntl(nextConfig);
