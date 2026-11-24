import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { deleteExperience } from "@/lib/actions/admin";
import { DeleteButton } from "@/components/admin/RowActions";
import { Photo } from "@/components/ui/Photo";
import { formatEur } from "@/lib/format";

export const metadata: Metadata = { title: "Expériences" };

export default async function AdminExperiencesPage() {
  await requireAdminPage();
  const rows = await prisma.experience.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="display-md mt-3">Expériences</h1>
        </div>
        <Link href="/admin/experiences/nouveau" className="btn btn-primary">
          Nouvelle expérience
        </Link>
      </header>
      <ul className="divide-y divide-rule border-y border-rule">
        {rows.map((e) => (
          <li key={e.id} className="grid items-center gap-4 py-4 sm:grid-cols-[6rem_1fr_auto]">
            <Photo src={e.image} locale="fr" ratio="4/3" sizes="96px" showCredit={false} />
            <div>
              <Link href={`/admin/experiences/${e.id}`} className="font-serif text-2xl hover:text-earth-deep">
                {e.titleFr}
              </Link>
              <p className="mt-1 text-sm text-muted">
                {e.placeFr} · {e.durationHours} h · {formatEur(e.priceEur, "fr")} · {e.published ? "Publiée" : "Brouillon"}
              </p>
            </div>
            <div className="flex items-center gap-5 text-sm">
              <Link href={`/admin/experiences/${e.id}`} className="link-line">
                Modifier
              </Link>
              <DeleteButton action={deleteExperience.bind(null, e.id)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
