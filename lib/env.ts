import { z } from "zod";
import { isLocalUrl, resolveDemoMode } from "./demo-mode";

/**
 * Environment variables, checked once when the server starts (instrumentation.ts)
 * and when `next build` runs (next.config.ts). In production without demo mode, a
 * missing or placeholder secret stops the application instead of letting it run
 * half configured. No Next.js or server-only import: the seed and scripts use it too.
 */

const PLACEHOLDERS = new Set(["change-me", "changeme", "secret", "xxx"]);

const optional = z
  .string()
  .optional()
  .transform((v) => (v?.trim() ? v.trim() : undefined));

const postgresUrl = z
  .string({ required_error: "manquante" })
  .regex(/^postgres(ql)?:\/\//, "URL PostgreSQL attendue (postgresql://…)");

const baseSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: postgresUrl,
  // Neon: direct (non-pooled) connection, used by `prisma migrate`. Locally, the same URL as DATABASE_URL.
  DIRECT_URL: postgresUrl,
  AUTH_SECRET: z.string({ required_error: "manquante" }).min(1, "manquante"),
  NEXT_PUBLIC_SITE_URL: z.string().url("doit être une URL complète (https://…)").default("http://localhost:3000"),
  DEMO_MODE: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["true", "false"], { message: "doit valoir true, false ou rester vide" }).optional()),
  AUTH_TRUST_HOST: optional,
});

export type Env = z.infer<typeof baseSchema> & { demoMode: boolean; production: boolean };

type Problem = { name: string; message: string };

/** Every problem at once, so that a deployment is fixed in one pass. */
export function checkEnv(source: NodeJS.ProcessEnv = process.env): { env?: Env; problems: Problem[] } {
  const parsed = baseSchema.safeParse(source);
  if (!parsed.success) {
    return { problems: parsed.error.issues.map((i) => ({ name: String(i.path[0]), message: i.message })) };
  }
  const data = parsed.data;
  const production = data.NODE_ENV === "production";
  const demoMode = resolveDemoMode(data.DEMO_MODE, data.NEXT_PUBLIC_SITE_URL);
  const problems: Problem[] = [];

  if (production) {
    // Sessions and password-reset links are signed with this secret: it must be long and random.
    if (data.AUTH_SECRET.length < 32 || PLACEHOLDERS.has(data.AUTH_SECRET.toLowerCase())) {
      problems.push({ name: "AUTH_SECRET", message: "32 caractères aléatoires au moins en production (voir README)" });
    }
  }

  if (production && !demoMode) {
    const url = data.NEXT_PUBLIC_SITE_URL;
    if (isLocalUrl(url) || !url.startsWith("https://")) {
      problems.push({ name: "NEXT_PUBLIC_SITE_URL", message: "adresse publique en https:// attendue hors mode démo" });
    }
    for (const name of ["DATABASE_URL", "DIRECT_URL"] as const) {
      if (/@(localhost|127\.0\.0\.1)[:/]/.test(data[name])) problems.push({ name, message: "base locale refusée hors mode démo" });
    }
  }

  return { env: { ...data, demoMode, production }, problems };
}

/** Throws with the list of problems; used where the application must refuse to start. */
export function assertEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const { env, problems } = checkEnv(source);
  if (!env || problems.length) {
    const lines = problems.map((p) => `  - ${p.name} : ${p.message}`).join("\n");
    throw new Error(`Configuration invalide, l'application ne démarre pas :\n${lines}\nVoir .env.example et le README.`);
  }
  return env;
}
