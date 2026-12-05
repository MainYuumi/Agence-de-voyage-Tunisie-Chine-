import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarnetEditor } from "@/components/admin/CarnetEditor";
import { requireAdminPage } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Carnet de voyage" };

export default async function CarnetPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true, preferredLocale: true } }, tour: { select: { titleFr: true } } },
  });
  if (!booking) notFound();
  const locale = booking.user.preferredLocale === "fr" || booking.user.preferredLocale === "en" ? booking.user.preferredLocale : "zh";

  return (
    <div className="max-w-4xl space-y-10">
      <header>
        <p className="eyebrow">
          <Link href="/admin/reservations" className="link-line">
            Réservations
          </Link>
        </p>
        <h1 className="display-md mt-3">Carnet de voyage</h1>
        <p className="mt-3 text-sm text-muted">
          <span className="font-mono">{booking.reference}</span> · {booking.user.name} · {booking.tour.titleFr} · départ le {formatDate(booking.startDate, "fr")}
        </p>
        <p className="mt-4 max-w-2xl text-sm text-muted">
          Le carnet reprend la réservation et le programme réel du circuit. Générez l’aperçu, ouvrez-le et relisez-le : l’envoi ne se débloque que pour le carnet
          que vous venez de relire.
        </p>
        {booking.status === "CANCELLED" ? <p className="mt-4 text-sm text-danger">Cette réservation est annulée : aucun carnet ne peut être généré.</p> : null}
      </header>
      {booking.status !== "CANCELLED" ? <CarnetEditor bookingId={booking.id} defaultLocale={locale} clientEmail={booking.user.email} /> : null}
    </div>
  );
}
