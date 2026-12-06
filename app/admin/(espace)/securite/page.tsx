import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { admin2faMethod } from "@/lib/env";
import { RegenerateBackupCodes } from "@/components/admin/TwoFactor";
import { ADMIN_SESSION_MS } from "@/auth.config";

export const metadata: Metadata = { title: "Sécurité" };

export default async function SecurityPage() {
  const session = await requireAdminPage();
  const [user, codesLeft] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id }, select: { totpEnabledAt: true } }),
    prisma.backupCode.count({ where: { userId: session.user.id, usedAt: null } }),
  ]);
  const method = admin2faMethod();
  const fmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Africa/Tunis" });

  return (
    <div className="max-w-2xl space-y-10">
      <header>
        <p className="eyebrow">Compte</p>
        <h1 className="display-md mt-3">Sécurité</h1>
      </header>
      <section className="space-y-3 border border-rule bg-surface p-6 text-sm leading-relaxed">
        <h2 className="font-serif text-2xl">Double authentification</h2>
        {method === "email" ? (
          <p>
            Chaque connexion à l’administration demande un code à 6 chiffres envoyé par email : valable 10 minutes, utilisable une seule
            fois, annulé après 5 essais. Une session d’administration se ferme après 30 minutes sans activité, et au bout de {ADMIN_SESSION_MS / 3_600_000} heures au plus ; elle ne survit pas à la fermeture du navigateur.
          </p>
        ) : (
          <p>
            Active depuis le {user?.totpEnabledAt ? fmt.format(user.totpEnabledAt) : "—"}. Chaque connexion à l’administration demande le
            code de votre application d’authentification. Une session d’administration se ferme après 30 minutes sans activité, et au bout de {ADMIN_SESSION_MS / 3_600_000} heures au plus ; elle ne survit pas à la fermeture du navigateur.
          </p>
        )}
        <p>
          Codes de secours restants : <strong>{codesLeft}</strong> sur 10.
          {codesLeft <= 3 ? " Pensez à en générer de nouveaux." : ""}
        </p>
      </section>
      <section className="space-y-4 border border-rule bg-surface p-6 text-sm">
        <h2 className="font-serif text-2xl">Nouveaux codes de secours</h2>
        <p className="text-muted">
          Ils servent si votre boîte email est inaccessible. Les codes actuels cesseront de fonctionner.{" "}
          {method === "email" ? "Confirmez avec votre mot de passe." : "Saisissez d’abord un code de votre application."}
        </p>
        <RegenerateBackupCodes method={method} />
      </section>
      <section className="space-y-3 border border-rule bg-surface p-6 text-sm leading-relaxed">
        <h2 className="font-serif text-2xl">{method === "email" ? "Email inaccessible" : "Téléphone perdu"}</h2>
        <p>
          Connectez-vous avec un code de secours. Sans code de secours, la personne qui gère l’hébergement lance{" "}
          <code>npm run admin:create</code> avec votre adresse : le mot de passe est remplacé et la double authentification est à
          reconfigurer à la connexion suivante.
        </p>
      </section>
    </div>
  );
}
