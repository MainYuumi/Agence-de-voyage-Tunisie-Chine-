import type { Metadata } from "next";
import Link from "next/link";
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
type Params = { action?: string; qui?: string; du?: string; au?: string; page?: string };

/** `YYYY-MM-DD` that is a real date, else undefined. */
const day = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) ? v : undefined);

export default async function AuditPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdminPage();
  const sp = await searchParams;
  // Every filter is read and validated here; the query is filtered by the database, never in the browser.
  const action = sp.action && /^[a-z0-9.]{1,60}$/.test(sp.action) ? sp.action : undefined;
  const qui = sp.qui?.trim().slice(0, 120) || undefined;
  const du = day(sp.du);
  const au = day(sp.au);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  // Days are Tunis days (UTC+1 all year since 2009).
  const createdAt = du || au ? { ...(du ? { gte: new Date(`${du}T00:00:00+01:00`) } : {}), ...(au ? { lte: new Date(`${au}T23:59:59.999+01:00`) } : {}) } : undefined;
  const where = {
    ...(action ? { action } : {}),
    ...(qui ? { actorEmail: { contains: qui, mode: "insensitive" as const } } : {}),
    ...(createdAt ? { createdAt } : {}),
  };
  const filtered = Object.keys(where).length > 0;
  const [entries, total] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, take: PAGE, skip: (page - 1) * PAGE }),
    prisma.auditLog.count({ where }),
  ]);
  const fmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium", timeZone: "Africa/Tunis" });
  const href = (p: number) => `/admin/audit?${new URLSearchParams({ ...(action ? { action } : {}), ...(qui ? { qui } : {}), ...(du ? { du } : {}), ...(au ? { au } : {}), page: String(p) })}`;
  const options = action && !(action in ACTIONS) ? { ...ACTIONS, [action]: action } : ACTIONS;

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
            {Object.entries(options).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="qui" className="field-label">
            Qui (email)
          </label>
          <input id="qui" name="qui" type="search" defaultValue={qui ?? ""} maxLength={120} className="field mt-2" />
        </div>
        <div>
          <label htmlFor="du" className="field-label">
            Du
          </label>
          <input id="du" name="du" type="date" defaultValue={du ?? ""} className="field mt-2" />
        </div>
        <div>
          <label htmlFor="au" className="field-label">
            Au
          </label>
          <input id="au" name="au" type="date" defaultValue={au ?? ""} className="field mt-2" />
        </div>
        <button type="submit" className="btn btn-outline">
          Filtrer
        </button>
        {filtered ? (
          <Link href="/admin/audit" className="link-line pb-3 text-sm">
            Tout afficher
          </Link>
        ) : null}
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
                  {filtered ? (
                    <>
                      Aucune entrée pour ce filtre.{" "}
                      <Link href="/admin/audit" className="link-line">
                        Tout afficher
                      </Link>
                    </>
                  ) : (
                    "Aucune entrée."
                  )}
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
