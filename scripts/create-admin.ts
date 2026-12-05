import "./load-env";
import { PrismaClient } from "@prisma/client";
import { createHmac } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";

/**
 * `npm run admin:create`: creates the administrator account, or resets its password if the
 * email already exists (the account then becomes ADMIN). It is also the way back in for an admin
 * who lost both the authenticator and the backup codes: the second factor is reset, and set up
 * again at the next sign-in. Reads ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME from the
 * environment, never from the command line (it would stay in the shell history). Remove ADMIN_PASSWORD from the environment once the account exists.
 */

const schema = z.object({
  ADMIN_EMAIL: z.string().trim().toLowerCase().email("ADMIN_EMAIL : adresse email invalide"),
  ADMIN_PASSWORD: z
    .string({ error: "ADMIN_PASSWORD : manquant" })
    .min(12, "ADMIN_PASSWORD : 12 caractères au moins")
    .max(100, "ADMIN_PASSWORD : 100 caractères au plus")
    .regex(/[a-z]/, "ADMIN_PASSWORD : une minuscule au moins")
    .regex(/[A-Z]/, "ADMIN_PASSWORD : une majuscule au moins")
    .regex(/[0-9]/, "ADMIN_PASSWORD : un chiffre au moins")
    .regex(/[^A-Za-z0-9]/, "ADMIN_PASSWORD : un symbole au moins"),
  ADMIN_NAME: z.string().trim().min(1).max(80).default("Yasmine Dhaou"),
});

async function main() {
  const parsed = schema.safeParse({ ...process.env, ADMIN_EMAIL: process.env.ADMIN_EMAIL ?? "" });
  if (!parsed.success) {
    console.error(["Administrateur non créé :", ...parsed.error.issues.map((i) => `  - ${i.message}`)].join("\n"));
    process.exit(1);
  }
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password, ADMIN_NAME: name } = parsed.data;

  const prisma = new PrismaClient();
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true } });
    if (existing) {
      await prisma.$transaction([
        prisma.user.update({
          where: { id: existing.id },
          data: { passwordHash, role: "ADMIN", emailVerified: new Date(), totpSecret: null, totpEnabledAt: null, totpLastStep: null },
        }),
        prisma.backupCode.deleteMany({ where: { userId: existing.id } }),
        prisma.adminLoginCode.deleteMany({ where: { userId: existing.id } }),
        // Lifts this address's sign-in lockout (same key as lib/rate-limit.ts, scope "login:fail").
        prisma.rateLimitHit.deleteMany({ where: { key: createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`login:fail\n${email}`).digest("hex") } }),
        prisma.auditLog.create({ data: { actorId: existing.id, actorEmail: email, action: "admin.script.reset" } }),
      ]);
      console.log(`Compte ${email} : mot de passe remplacé, double authentification réinitialisée${existing.role === "ADMIN" ? "" : ", rôle ADMIN attribué"}.`);
    } else {
      const user = await prisma.user.create({ data: { email, passwordHash, name, role: "ADMIN", preferredLocale: "fr", emailVerified: new Date() } });
      await prisma.auditLog.create({ data: { actorId: user.id, actorEmail: email, action: "admin.script.create" } });
      console.log(`Administrateur ${email} créé.`);
    }
    console.log("À la première connexion, l'application demande de configurer la double authentification (TOTP).");
    console.log("Retirez ADMIN_PASSWORD de l'environnement maintenant que le compte existe.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
