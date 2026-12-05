import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { findBookings, parseBookingFilters } from "@/lib/admin-bookings";
import { BookingStatusSelect } from "@/components/admin/StatusSelect";
import { formatDate, formatEur, formatTnd } from "@/lib/format";

export const metadata: Metadata = { title: "Réservations" };

const PAY_FR: Record<string, string> = { WECHAT: "WeChat Pay", ALIPAY: "Alipay", UNIONPAY: "UnionPay", CARD: "Carte" };

export default async function AdminBookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const filters = parseBookingFilters(await searchParams);
  const [rows, tours] = await Promise.all([
    findBookings(filters),
    prisma.tour.findMany({ select: { id: true, titleFr: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]).toString();
  const total = rows.filter((r) => r.status === "CONFIRMED").reduce((s, r) => s + r.totalEur, 0);

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Ventes</p>
          <h1 className="display-md mt-3">Réservations</h1>
        </div>
        <a href={`/api/admin/reservations${qs ? `?${qs}` : ""}`} className="btn btn-outline btn-sm">
          <Download size={14} strokeWidth={1.25} aria-hidden /> Exporter en CSV
        </a>
      </header>

      <form method="get" className="grid gap-4 border border-rule bg-surface p-5 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="q" className="field-label">
            Recherche
          </label>
          <input id="q" name="q" defaultValue={filters.q} placeholder="Référence, nom, email" className="field" />
        </div>
        <div>
          <label htmlFor="status" className="field-label">
            Statut
          </label>
          <select id="status" name="status" defaultValue={filters.status ?? ""} className="field">
            <option value="">Tous</option>
            <option value="PENDING">En attente</option>
            <option value="CONFIRMED">Confirmée</option>
            <option value="CANCELLED">Annulée</option>
          </select>
        </div>
        <div>
          <label htmlFor="tour" className="field-label">
            Circuit
          </label>
          <select id="tour" name="tour" defaultValue={filters.tour ?? ""} className="field">
            <option value="">Tous</option>
            {tours.map((t) => (
              <option key={t.id} value={t.id}>
                {t.titleFr}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="from" className="field-label">
            Départ après
          </label>
          <input id="from" name="from" type="date" defaultValue={filters.from} className="field" />
        </div>
        <div>
          <label htmlFor="to" className="field-label">
            Départ avant
          </label>
          <input id="to" name="to" type="date" defaultValue={filters.to} className="field" />
        </div>
        <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-6">
          <button type="submit" className="btn btn-primary btn-sm">
            Filtrer
          </button>
          {qs ? (
            <Link href="/admin/reservations" className="link-line text-sm">
              Réinitialiser
            </Link>
          ) : null}
          <p className="ml-auto text-sm text-muted">
            {rows.length} réservation(s) · {formatEur(total, "fr")} confirmés
          </p>
        </div>
      </form>

      <div className="overflow-x-auto border border-rule bg-surface">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="caption text-left">
            <tr className="border-b border-rule">
              <th className="px-4 py-3 font-normal">Référence</th>
              <th className="px-4 py-3 font-normal">Client</th>
              <th className="px-4 py-3 font-normal">Circuit</th>
              <th className="px-4 py-3 font-normal">Départ</th>
              <th className="px-4 py-3 text-right font-normal">Voy.</th>
              <th className="px-4 py-3 text-right font-normal">Montant</th>
              <th className="px-4 py-3 font-normal">Paiement</th>
              <th className="px-4 py-3 font-normal">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-muted">
                  Aucune réservation ne correspond à ces filtres.
                </td>
              </tr>
            ) : (
              rows.map((b) => (
                <tr key={b.id} className="align-top">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs">{b.reference}</span>
                    <span className="block text-xs text-muted">{formatDate(b.createdAt, "fr", "short")}</span>
                  </td>
                  <td className="px-4 py-3">
                    {b.user.name}
                    <span className="block text-xs text-muted">{b.user.email}</span>
                  </td>
                  <td className="px-4 py-3">
                    {b.tour.titleFr}
                    {b.notes ? <span className="mt-1 block max-w-xs text-xs text-muted">« {b.notes} »</span> : null}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(b.startDate, "fr", "short")}</td>
                  <td className="px-4 py-3 text-right">{b.travelers}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {formatEur(b.totalEur, "fr")}
                    <span className="block text-xs text-muted">{formatTnd(b.totalTnd, "fr")}</span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {b.payment?.provider === "KONNECT" ? "Konnect" : b.payment?.method ? `${PAY_FR[b.payment.method]} (simulé)` : "—"}
                    <span className="block text-muted">{b.payment?.status}</span>
                    {b.payment?.provider === "KONNECT" && b.payment.providerRef ? <span className="block font-mono text-muted">{b.payment.providerRef}</span> : null}
                  </td>
                  <td className="px-4 py-3">
                    <BookingStatusSelect id={b.id} status={b.status} reference={b.reference} />
                    {b.status !== "CANCELLED" ? (
                      <Link href={`/admin/reservations/${b.id}/carnet`} className="link-line mt-2 inline-block text-xs">
                        Générer le carnet
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
