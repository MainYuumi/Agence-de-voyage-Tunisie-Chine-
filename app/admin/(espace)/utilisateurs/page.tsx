import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { clientDetail, clientStats, findClients, PAGE_SIZE, parseClientFilters, type ClientFilters } from "@/lib/admin-clients";
import { Drawer } from "@/components/admin/Drawer";
import { UserTabs } from "@/components/admin/TeamTabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate, formatEur } from "@/lib/format";
import { formatPersonName, initials } from "@/lib/person-name";

export const metadata: Metadata = { title: "Clients" };

const LANG_LABEL = { zh: "中文", fr: "FR", en: "EN" } as Record<string, string>;
const STATUS_FR: Record<string, string> = { PENDING: "En attente", CONFIRMED: "Confirmée", CANCELLED: "Annulée", NEW: "Nouvelle", HANDLED: "Traitée" };

function LangPill({ lang }: { lang: string }) {
  return <span className="inline-flex rounded-full border border-blue-deep/40 px-2.5 py-0.5 text-xs font-semibold text-blue-deep">{LANG_LABEL[lang] ?? lang.toUpperCase()}</span>;
}

function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full bg-blue-deep/10 font-serif text-blue-deep ${size === "lg" ? "h-14 w-14 text-2xl" : "h-10 w-10 text-lg"}`}>
      {initials(name)}
    </span>
  );
}

export default async function AdminClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const filters = parseClientFilters(await searchParams);
  const [stats, list, teamCount, detail] = await Promise.all([
    clientStats(),
    findClients(filters),
    prisma.user.count({ where: { role: "ADMIN" } }),
    filters.client ? clientDetail(filters.client) : null,
  ]);

  const query = (patch: Partial<Record<keyof ClientFilters, string | number | undefined>>) => {
    const merged: Record<string, string | number | undefined> = { q: filters.q, lang: filters.lang, since: filters.since, bookings: filters.bookings, sort: filters.sort === "recent" ? undefined : filters.sort, page: filters.page > 1 ? filters.page : undefined, ...patch };
    const qs = new URLSearchParams(Object.entries(merged).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)]));
    return qs.toString() ? `?${qs}` : "";
  };
  const exportQs = query({ page: undefined, client: undefined });
  const language = (l: keyof typeof stats.langs) => stats.langs[l];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Comptes</p>
          <h1 className="display-md mt-3">Utilisateurs</h1>
          <p className="mt-2 text-sm">Les clients et l’équipe d’administration, chacun dans son onglet.</p>
        </div>
        <a href={`/api/admin/users${exportQs}`} className="btn btn-outline btn-sm">
          <Download size={14} strokeWidth={1.25} aria-hidden /> Exporter en CSV
        </a>
      </header>

      <UserTabs current="clients" clients={stats.total} team={teamCount} />

      <section aria-label="Chiffres clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Clients", stats.total],
          ["Nouveaux ce mois-ci", stats.thisMonth],
          ["Avec une réservation", stats.withBooking],
        ].map(([label, value]) => (
          <div key={String(label)} className="border border-rule bg-surface p-5">
            <p className="caption">{label}</p>
            <p className="mt-3 font-serif text-5xl leading-none text-blue-deep">{value}</p>
          </div>
        ))}
        <div className="border border-rule bg-surface p-5">
          <p className="caption">Langue</p>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            {(["zh", "fr", "en"] as const).map((l) => (
              <div key={l}>
                <dd className="font-serif text-4xl leading-none text-blue-deep">{language(l)}</dd>
                <dt className="mt-1 text-xs text-muted">{LANG_LABEL[l]}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <form method="get" className="grid gap-4 border border-rule bg-surface p-5 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="q" className="field-label">Recherche</label>
          <input id="q" name="q" defaultValue={filters.q} placeholder="Nom ou email" className="field" />
        </div>
        <div>
          <label htmlFor="lang" className="field-label">Langue</label>
          <select id="lang" name="lang" defaultValue={filters.lang ?? ""} className="field">
            <option value="">Toutes</option>
            <option value="zh">中文</option>
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </div>
        <div>
          <label htmlFor="since" className="field-label">Inscrit</label>
          <select id="since" name="since" defaultValue={filters.since ?? ""} className="field">
            <option value="">Depuis toujours</option>
            <option value="30">Ces 30 jours</option>
            <option value="90">Ces 90 jours</option>
            <option value="365">Cette année</option>
          </select>
        </div>
        <div>
          <label htmlFor="bookings" className="field-label">Réservations</label>
          <select id="bookings" name="bookings" defaultValue={filters.bookings ?? ""} className="field">
            <option value="">Toutes</option>
            <option value="with">Avec réservation</option>
            <option value="without">Sans réservation</option>
          </select>
        </div>
        <div>
          <label htmlFor="sort" className="field-label">Tri</label>
          <select id="sort" name="sort" defaultValue={filters.sort} className="field">
            <option value="recent">Inscription récente</option>
            <option value="old">Inscription ancienne</option>
            <option value="name">Nom (A–Z)</option>
            <option value="bookings">Plus de réservations</option>
          </select>
        </div>
        <div className="flex items-end gap-3 sm:col-span-2 lg:col-span-6">
          <button type="submit" className="btn btn-primary btn-sm">Filtrer</button>
          <Link href="/admin/utilisateurs" className="link-quiet text-sm">Réinitialiser</Link>
          <span className="ml-auto text-sm text-muted" aria-live="polite">{list.total} client{list.total > 1 ? "s" : ""}</span>
        </div>
      </form>

      {list.rows.length === 0 ? (
        <p className="border border-rule bg-surface p-8 text-muted">Aucun client ne correspond à ces filtres.</p>
      ) : (
        <div className="border border-rule bg-surface">
          <div className="caption hidden grid-cols-[minmax(0,2.4fr)_minmax(0,1.6fr)_5rem_6rem_7rem] gap-4 border-b border-rule px-5 py-3 md:grid">
            <span>Client</span>
            <span>Email</span>
            <span>Langue</span>
            <span className="text-right">Réservations</span>
            <span>Inscrit le</span>
          </div>
          <ul className="divide-y divide-rule">
            {list.rows.map((u) => (
              <li key={u.id}>
                <Link
                  href={query({ client: u.id })}
                  scroll={false}
                  className="grid items-center gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-blue-deep/5 focus-visible:bg-blue-deep/5 md:grid-cols-[minmax(0,2.4fr)_minmax(0,1.6fr)_5rem_6rem_7rem]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar name={u.name} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink">{formatPersonName(u.name)}</span>
                      <span className="block truncate text-sm text-muted md:hidden">{u.email}</span>
                    </span>
                  </span>
                  <span className="hidden truncate text-sm md:block">{u.email}</span>
                  <span className="flex items-center justify-between gap-3 md:block">
                    <LangPill lang={u.preferredLocale} />
                    <span className="text-sm text-muted md:hidden">
                      {u._count.bookings} réservation{u._count.bookings > 1 ? "s" : ""} · {formatDate(u.createdAt, "fr", "short")}
                    </span>
                  </span>
                  <span className="hidden text-right font-serif text-2xl text-blue-deep md:block">{u._count.bookings}</span>
                  <span className="hidden text-sm md:block">{formatDate(u.createdAt, "fr", "short")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {list.pages > 1 ? (
        <nav aria-label="Pages" className="flex items-center justify-between gap-4 text-sm">
          {filters.page > 1 ? (
            <Link href={query({ page: filters.page - 1 > 1 ? filters.page - 1 : undefined })} className="btn btn-outline btn-sm"><ChevronLeft size={16} aria-hidden /> Précédent</Link>
          ) : <span />}
          <span className="text-muted">Page {filters.page} sur {list.pages} · {PAGE_SIZE} par page</span>
          {filters.page < list.pages ? (
            <Link href={query({ page: filters.page + 1 })} className="btn btn-outline btn-sm">Suivant <ChevronRight size={16} aria-hidden /></Link>
          ) : <span />}
        </nav>
      ) : null}

      {detail ? (
        <Drawer title={formatPersonName(detail.user.name)} closeHref={`/admin/utilisateurs${query({ client: undefined })}`}>
          <section className="flex items-center gap-4">
            <Avatar name={detail.user.name} size="lg" />
            <div className="min-w-0">
              <LangPill lang={detail.user.preferredLocale} />
              <p className="mt-2 text-sm text-muted">Inscrit le {formatDate(detail.user.createdAt, "fr")}</p>
            </div>
          </section>
          <section aria-labelledby="d-contact">
            <h3 id="d-contact" className="caption">Coordonnées</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div><dt className="text-muted">Email</dt><dd className="break-all">{detail.user.email}</dd></div>
              <div><dt className="text-muted">Téléphone</dt><dd>{detail.user.phone ?? "—"}</dd></div>
              <div><dt className="text-muted">WeChat</dt><dd>{detail.user.wechatId ?? "—"}</dd></div>
            </dl>
          </section>
          <section aria-labelledby="d-bookings">
            <h3 id="d-bookings" className="caption">Réservations ({detail.user.bookings.length})</h3>
            {detail.user.bookings.length === 0 ? <p className="mt-3 text-sm text-muted">Aucune réservation.</p> : (
              <ul className="mt-3 space-y-3">
                {detail.user.bookings.map((b) => (
                  <li key={b.id} className="border border-rule p-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2"><StatusBadge status={b.status} label={STATUS_FR[b.status] ?? b.status} /><span className="caption">{b.reference}</span></div>
                    <p className="mt-2 font-medium">{b.tour.titleFr}</p>
                    <p className="text-muted">{formatDate(b.startDate, "fr", "short")} · {b.travelers} voyageur{b.travelers > 1 ? "s" : ""} · {formatEur(b.totalEur, "fr")}</p>
                    <Link href={`/admin/reservations?q=${b.reference}`} className="link-line mt-1 inline-block text-xs">Ouvrir dans les réservations</Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="d-requests">
            <h3 id="d-requests" className="caption">Demandes sur-mesure ({detail.user.customRequests.length})</h3>
            {detail.user.customRequests.length === 0 ? <p className="mt-3 text-sm text-muted">Aucune demande.</p> : (
              <ul className="mt-3 space-y-3">
                {detail.user.customRequests.map((r) => (
                  <li key={r.id} className="border border-rule p-3 text-sm">
                    <div className="flex items-center gap-2"><StatusBadge status={r.status} label={STATUS_FR[r.status] ?? r.status} /><span className="text-muted">{formatDate(r.createdAt, "fr", "short")}</span></div>
                    {r.message ? <p className="mt-2 line-clamp-3 text-muted">{r.message}</p> : null}
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/demandes" className="link-line mt-3 inline-block text-xs">Toutes les demandes</Link>
          </section>
          <section aria-labelledby="d-messages">
            <h3 id="d-messages" className="caption">Messages de contact ({detail.messages.length})</h3>
            {detail.messages.length === 0 ? <p className="mt-3 text-sm text-muted">Aucun message.</p> : (
              <ul className="mt-3 space-y-3">
                {detail.messages.map((m) => (
                  <li key={m.id} className="border border-rule p-3 text-sm">
                    <div className="flex items-center gap-2"><StatusBadge status={m.status} label={STATUS_FR[m.status] ?? m.status} /><span className="text-muted">{formatDate(m.createdAt, "fr", "short")}</span></div>
                    <p className="mt-2">{m.subject}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Drawer>
      ) : null}
    </div>
  );
}
