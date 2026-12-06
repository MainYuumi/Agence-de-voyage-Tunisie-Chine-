import "../scripts/load-env";
import { PrismaClient } from "@prisma/client";
import { resolveDemoMode } from "../lib/demo-mode";
import { seedAllContent } from "./seed-content";
import { seedDemo } from "./seed-demo";

/**
 * `npx prisma db seed` (or `npm run db:seed`):
 * - test mode (DEMO_MODE=true, set only by the test scripts and the CI): the database is emptied and refilled
 *   with contents, test accounts and bookings (prisma/seed-demo.ts);
 * - otherwise, or with --production (`npm run db:seed:prod`): contents only (circuits,
 *   experiences, articles), added when missing, no account, no booking, nothing deleted.
 *   `--overwrite` also rewrites the existing contents from the seed files; `--refresh=slug,slug` only those circuits.
 * The first administrator is created by `npm run admin:create`.
 */

const args = new Set(process.argv.slice(2));
const demoMode = resolveDemoMode(process.env.DEMO_MODE);
const production = args.has("--production") || !demoMode;
const prisma = new PrismaClient();

async function main() {
  if (production) {
    console.log("Seed de production : contenus seulement (aucun compte, aucune réservation).");
    const refresh = process.argv.find((a) => a.startsWith("--refresh="))?.slice(10).split(",").filter(Boolean);
    await seedAllContent(prisma, { overwrite: args.has("--overwrite"), refresh });
  } else {
    console.log("Seed de test (DEMO_MODE=true) : la base est vidée puis recréée.");
    await seedDemo(prisma);
  }

  const [users, tours, experiences, articles, bookings] = await Promise.all([
    prisma.user.count(),
    prisma.tour.count(),
    prisma.experience.count(),
    prisma.article.count(),
    prisma.booking.count(),
  ]);
  console.log(`Seed OK: ${users} users, ${tours} tours, ${experiences} experiences, ${articles} articles, ${bookings} bookings`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
