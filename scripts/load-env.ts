import { existsSync } from "node:fs";

/**
 * Scripts run with tsx outside Next.js: load .env when there is one (local machine).
 * Variables already set (Vercel, CI, the shell) win over the file.
 */
if (existsSync(".env")) process.loadEnvFile(".env");
