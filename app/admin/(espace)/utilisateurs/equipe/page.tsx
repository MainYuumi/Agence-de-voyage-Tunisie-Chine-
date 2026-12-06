import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { admin2faMethod } from "@/lib/env";
import { inviteState } from "@/lib/admin-team";
import { InviteForm, RemoveAdminButton, RevokeButton, TeamProvider } from "@/components/admin/TeamControls";
import { UserTabs } from "@/components/admin/TeamTabs";
import { formatDate } from "@/lib/format";
import { formatPersonName, initials } from "@/lib/person-name";

export const metadata: Metadata = { title: "Équipe" };

const dateTime = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Tunis" }).format(d) : "Jamais";

export default async function AdminTeamPage() {
  const session = await requireAdminPage();
  const method = admin2faMethod();
  const [admins, clients, invitations] = await Promise.all([
    prisma.user.findMany({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, createdAt: true, lastLoginAt: true, totpEnabledAt: true } }),
    prisma.user.count({ where: { role: "CLIENT" } }),
    prisma.adminInvitation.findMany({ where: { usedAt: null, revokedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } }),
  ]);
  const pending = invitations.filter((i) => inviteState(i) === "valid");

  return (
    <TeamProvider>
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Comptes</p>
        <h1 className="display-md mt-3">Utilisateurs</h1>
        <p className="mt-2 text-sm">Les clients et l’équipe d’administration, chacun dans son onglet.</p>
      </header>

      <UserTabs current="team" clients={clients} team={admins.length} />

      <section aria-labelledby="team-list" className="space-y-4">
        <h2 id="team-list" className="font-serif text-3xl">Administrateurs</h2>
        <ul className="divide-y divide-rule border border-rule bg-surface">
          {admins.map((a) => {
            const me = a.id === session.user.id;
            return (
              <li key={a.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
                <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-deep text-lg text-chaux font-serif">{initials(a.name)}</span>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-medium">
                    {formatPersonName(a.name)} {me ? <span className="ml-1 rounded-full bg-blue-deep/10 px-2 py-0.5 text-xs text-blue-deep">Vous</span> : null}
                  </p>
                  <p className="truncate text-sm text-muted">{a.email}</p>
                </div>
                <dl className="grid flex-1 basis-72 grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
                  <div><dt className="caption">Dernière connexion</dt><dd>{dateTime(a.lastLoginAt)}</dd></div>
                  <div>
                    <dt className="caption">Double authentification</dt>
                    <dd>
                      {method === "email" ? (
                        <span className="rounded-full bg-[#DCF3E4] px-2 py-0.5 text-xs font-semibold text-[#14532D]">Code par email</span>
                      ) : a.totpEnabledAt ? (
                        <span className="rounded-full bg-[#DCF3E4] px-2 py-0.5 text-xs font-semibold text-[#14532D]">Application activée</span>
                      ) : (
                        <span className="rounded-full bg-[#FCEBC8] px-2 py-0.5 text-xs font-semibold text-[#6B4300]">À configurer</span>
                      )}
                    </dd>
                  </div>
                  <div><dt className="caption">Ajouté le</dt><dd>{formatDate(a.createdAt, "fr", "short")}</dd></div>
                </dl>
                <div className="w-full sm:w-auto">
                  {me ? <span className="text-sm text-muted">Vous ne pouvez pas vous retirer</span> : <RemoveAdminButton id={a.id} email={a.email} name={formatPersonName(a.name)} />}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <>
        <section aria-labelledby="invite-title" className="border border-rule bg-surface p-6">
          <h2 id="invite-title" className="font-serif text-3xl">Inviter un administrateur</h2>
          <p className="mb-5 mt-2 max-w-2xl text-sm text-muted">
            Un lien d’invitation est envoyé par email, valable 48 heures, utilisable une seule fois. La personne crée son mot de passe, puis configure la double authentification à sa première connexion.
          </p>
          <InviteForm />
        </section>

        {pending.length > 0 ? (
          <section aria-labelledby="pending-title" className="space-y-3">
            <h2 id="pending-title" className="font-serif text-2xl">Invitations en attente</h2>
            <ul className="divide-y divide-rule border border-rule bg-surface">
              {pending.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span className="min-w-0 break-all">{i.email}</span>
                  <span className="text-muted">Envoyée le {dateTime(i.createdAt)} · expire le {dateTime(i.expiresAt)}</span>
                  <RevokeButton id={i.id} email={i.email} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </>
    </div>
    </TeamProvider>
  );
}
