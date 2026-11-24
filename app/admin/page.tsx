import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { RevenueChart, TopToursChart } from "@/components/admin/DashboardChartsLazy";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate, formatEur } from "@/lib/format";

export const metadata: Metadata = { title: "Tableau de bord" };

const STATUS_FR: Record<string, string> = { PENDING: "En attente", CONFIRMED: "Confirmée", CANCELLED: "Annulée" };

export default async function DashboardPage() {
  await requireAdminPage();

  const [all, tours, latest] = await Promise.all([
    prisma.booking.findMany({ select: { status: true, totalEur: true, createdAt: true, tourId: true } }),
    prisma.tour.findMany({ select: { id: true, titleFr: true } }),
    prisma.booking.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { tour: true, user: true } }),
  ]);

  const confirmed = all.filter((b) => b.status === "CONFIRMED");
  const revenue = confirmed.reduce((s, b) => s + b.totalEur, 0);
  const conversion = all.length ? Math.round((confirmed.length / all.length) * 100) : 0;
  const average = confirmed.length ? Math.round(revenue / confirmed.length) : 0;

  // Revenue per month (confirmed bookings, by booking date), last 6 months.
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
    return { key: `${d.getUTCFullYear()}-${d.getUTCMonth()}`, month: new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" }).format(d), revenue: 0 };
  });
  for (const b of confirmed) {
    const m = months.find((x) => x.key === `${b.createdAt.getUTCFullYear()}-${b.createdAt.getUTCMonth()}`);
    if (m) m.revenue += b.totalEur;
  }

  const titles = new Map(tours.map((t) => [t.id, t.titleFr]));
  const perTour = new Map<string, number>();
  for (const b of confirmed) perTour.set(b.tourId, (perTour.get(b.tourId) ?? 0) + 1);
  const topTours = [...perTour.entries()]
    .map(([id, bookings]) => ({ name: titles.get(id) ?? "—", bookings }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 6);

  const kpis = [
    { label: "Chiffre d’affaires confirmé", value: formatEur(revenue, "fr"), note: `${confirmed.length} réservations payées` },
    { label: "Réservations", value: String(all.length), note: `${all.filter((b) => b.status === "PENDING").length} en attente de paiement` },
    { label: "Taux de conversion", value: `${conversion} %`, note: "réservations payées / réservations créées" },
    { label: "Panier moyen", value: formatEur(average, "fr"), note: "par réservation confirmée" },
  ];

  return (
    <div className="space-y-14">
      <header>
        <p className="eyebrow">Administration</p>
        <h1 className="display-md mt-3">Tableau de bord</h1>
      </header>

      <section aria-label="Indicateurs" className="grid border-l border-t border-rule sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="border-b border-r border-rule bg-surface p-6">
            <p className="caption">{k.label}</p>
            <p className="mt-3 font-serif text-4xl leading-none">{k.value}</p>
            <p className="mt-3 text-xs text-muted">{k.note}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-10 xl:grid-cols-2">
        <section aria-labelledby="rev-title" className="border border-rule bg-surface p-6">
          <h2 id="rev-title" className="font-serif text-2xl">
            Chiffre d’affaires par mois
          </h2>
          <p className="mt-1 text-xs text-muted">Réservations confirmées, six derniers mois, par date de réservation</p>
          <div className="mt-6">
            <RevenueChart data={months.map(({ month, revenue }) => ({ month, revenue }))} />
          </div>
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-muted hover:text-ink">Voir les données</summary>
            <table className="mt-3 w-full">
              <tbody className="divide-y divide-rule">
                {months.map((m) => (
                  <tr key={m.key}>
                    <th scope="row" className="py-1.5 text-left font-normal text-muted">
                      {m.month}
                    </th>
                    <td className="py-1.5 text-right">{formatEur(m.revenue, "fr")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </section>

        <section aria-labelledby="top-title" className="border border-rule bg-surface p-6">
          <h2 id="top-title" className="font-serif text-2xl">
            Circuits les plus vendus
          </h2>
          <p className="mt-1 text-xs text-muted">Nombre de réservations confirmées</p>
          <div className="mt-6">
            {topTours.length ? <TopToursChart data={topTours} /> : <p className="text-sm text-muted">Aucune réservation confirmée.</p>}
          </div>
        </section>
      </div>

      <section aria-labelledby="latest-title">
        <div className="flex items-end justify-between">
          <h2 id="latest-title" className="font-serif text-2xl">
            Dernières réservations
          </h2>
          <Link href="/admin/reservations" className="link-line text-sm">
            Toutes les réservations
          </Link>
        </div>
        <div className="mt-6 overflow-x-auto border border-rule bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="caption text-left">
              <tr className="border-b border-rule">
                <th className="px-4 py-3 font-normal">Référence</th>
                <th className="px-4 py-3 font-normal">Client</th>
                <th className="px-4 py-3 font-normal">Circuit</th>
                <th className="px-4 py-3 font-normal">Départ</th>
                <th className="px-4 py-3 text-right font-normal">Montant</th>
                <th className="px-4 py-3 font-normal">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {latest.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono text-xs">{b.reference}</td>
                  <td className="px-4 py-3">{b.user.name}</td>
                  <td className="px-4 py-3">{b.tour.titleFr}</td>
                  <td className="px-4 py-3">{formatDate(b.startDate, "fr", "short")}</td>
                  <td className="px-4 py-3 text-right">{formatEur(b.totalEur, "fr")}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} label={STATUS_FR[b.status] ?? b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
