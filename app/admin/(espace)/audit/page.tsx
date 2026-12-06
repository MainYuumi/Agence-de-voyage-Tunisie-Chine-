import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";

export const metadata: Metadata = { title: "Journal d’audit" };

/** Plain-French names of the recorded actions. */
const ACTIONS: Record<string, string> = {
  "auth.login.password": "Connexion : mot de passe accepté",
  "auth.login.failed": "Connexion : mot de passe refusé",
  "auth.login.2fa": "Connexion : second facteur accepté",
  "auth.2fa.failed": "Second facteur refusé",
  "auth.2fa.code.sent": "Code de connexion envoyé par email",
  "auth.2fa.code.resent": "Code de connexion renvoyé par email",
  "auth.2fa.setup.failed": "Configuration du second facteur : code refusé",
  "auth.2fa.enabled": "Double authentification activée",
  "auth.2fa.backup.regenerated": "Nouveaux codes de secours",
  "auth.password.reset": "Mot de passe réinitialisé par email",
  "admin.script.create": "Compte créé par le script admin:create",
  "admin.script.reset": "Compte réinitialisé par le script admin:create",
  "tour.create": "Circuit créé",
  "tour.update": "Circuit modifié",
  "tour.publish": "Circuit publié",
  "tour.unpublish": "Circuit repassé en brouillon",
  "tour.delete": "Circuit supprimé",
  "experience.create": "Expérience créée",
  "experience.update": "Expérience modifiée",
  "experience.delete": "Expérience supprimée",
  "article.create": "Article créé",
  "article.update": "Article modifié",
  "article.delete": "Article supprimé",
  "booking.status": "Statut de réservation changé",
  "booking.export": "Export CSV des réservations",
  "booking.carnet.preview": "Carnet de voyage : aperçu généré",
  "booking.carnet.send": "Carnet de voyage envoyé au client",
  "request.update": "Demande sur-mesure traitée",
  "message.update": "Message traité",
  "user.role": "Rôle d’un utilisateur changé (ancien)",
  "team.invite": "Invitation d’un administrateur envoyée",
  "team.invite.revoke": "Invitation annulée",
  "team.invite.accepted": "Invitation acceptée : compte administrateur créé",
  "team.remove": "Administrateur retiré de l’équipe",
  "team.reverified": "Second facteur redemandé : accepté",
  "team.reverify.failed": "Second facteur redemandé : refusé",
  "client.export": "Export CSV des clients",
};

const PAGE = 100;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ action?: string; page?: string }> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const action = sp.action && sp.action in ACTIONS ? sp.action : undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const where = action ? { action } : {};
  const [entries, total] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, take: PAGE, skip: (page - 1) * PAGE }),
    prisma.auditLog.count({ where }),
  ]);
  const fmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium", timeZone: "Africa/Tunis" });
  const href = (p: number) => `/admin/audit?${new URLSearchParams({ ...(action ? { action } : {}), page: String(p) })}`;

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Sécurité</p>
        <h1 className="display-md mt-3">Journal d’audit</h1>
        <p className="mt-2 text-sm text-muted">
          Qui a fait quoi, et quand, dans l’administration (heure de Tunis). Les entrées ne peuvent être ni modifiées ni supprimées depuis
          le site.
        </p>
      </header>
      <form className="flex flex-wrap items-end gap-4" method="get">
        <div>
          <label htmlFor="action" className="field-label">
            Action
          </label>
          <select id="action" name="action" defaultValue={action ?? ""} className="field mt-2">
            <option value="">Toutes</option>
            {Object.entries(ACTIONS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-outline">
          Filtrer
        </button>
      </form>
      <div className="overflow-x-auto border border-rule bg-surface">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="caption text-left">
            <tr className="border-b border-rule">
              <th className="px-4 py-3 font-normal">Date</th>
              <th className="px-4 py-3 font-normal">Qui</th>
              <th className="px-4 py-3 font-normal">Quoi</th>
              <th className="px-4 py-3 font-normal">Sur</th>
              <th className="px-4 py-3 font-normal">Détails</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">
                  Aucune entrée.
                </td>
              </tr>
            ) : (
              entries.map((e) => (
                <tr key={e.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3">{fmt.format(e.createdAt)}</td>
                  <td className="px-4 py-3">{e.actorEmail}</td>
                  <td className="px-4 py-3">{ACTIONS[e.action] ?? e.action}</td>
                  <td className="px-4 py-3 font-mono text-xs">{e.target ?? ""}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{e.details ? JSON.stringify(e.details) : ""}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <nav aria-label="Pages" className="flex items-center justify-between text-sm">
        <span className="text-muted">
          {total} entrée(s){total > PAGE ? ` · page ${page} / ${Math.ceil(total / PAGE)}` : ""}
        </span>
        <span className="flex gap-6">
          {page > 1 ? <a href={href(page - 1)} className="link-line">Plus récentes</a> : null}
          {page * PAGE < total ? <a href={href(page + 1)} className="link-line">Plus anciennes</a> : null}
        </span>
      </nav>
    </div>
  );
}
