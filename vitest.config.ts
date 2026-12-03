import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL("./", import.meta.url));

/** Unit tests (tests/unit): pure logic, no database (Prisma is mocked where needed), no browser. */
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: root },
      // `import "server-only"` throws outside a React Server Component build.
      { find: /^server-only$/, replacement: fileURLToPath(new URL("./tests/support/server-only.ts", import.meta.url)) },
    ],
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    env: {
      AUTH_SECRET: "unit-test-secret-unit-test-secret-0123456789",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      DEMO_MODE: "true",
    },
  },
});
