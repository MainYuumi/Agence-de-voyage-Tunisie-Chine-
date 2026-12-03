import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { deleteTour, setTourPublished } from "@/lib/actions/admin";
import { DeleteButton, PublishToggle } from "@/components/admin/RowActions";
import { Photo } from "@/components/ui/Photo";
import { formatEur } from "@/lib/format";

export const metadata: Metadata = { title: "Circuits" };

export default async function AdminToursPage() {
  await requireAdminPage();
  const tours = await prisma.tour.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { bookings: true, days: true } } },
  });

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="display-md mt-3">Circuits</h1>
        </div>
        <Link href="/admin/circuits/nouveau" className="btn btn-primary">
          Nouveau circuit
        </Link>
      </header>

      <ul className="divide-y divide-rule border-y border-rule">
        {tours.map((t) => (
          <li key={t.id} className="grid items-center gap-4 py-4 sm:grid-cols-[6rem_1fr_auto]">
            <Photo src={t.heroImage} locale="fr" ratio="4/3" sizes="96px" showCredit={false} />
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <PublishToggle published={t.published} action={setTourPublished.bind(null, t.id)} />
                {t.featured ? <span className="caption">Mis en avant</span> : null}
              </div>
              <Link href={`/admin/circuits/${t.id}`} className="mt-2 block font-serif text-2xl hover:text-earth-deep">
                {t.titleFr} <span className="font-sans text-sm text-muted">· {t.titleZh}</span>
              </Link>
              <p className="mt-1 text-sm text-muted">
                {t._count.days} jours · {formatEur(t.priceEur, "fr")} · {t._count.bookings} réservation(s) · /{t.slug}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <Link href={`/fr/circuits/${t.slug}`} className="link-quiet text-muted" target="_blank">
                Voir
              </Link>
              <Link href={`/admin/circuits/${t.id}`} className="link-line">
                Modifier
              </Link>
              <DeleteButton action={deleteTour.bind(null, t.id)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
