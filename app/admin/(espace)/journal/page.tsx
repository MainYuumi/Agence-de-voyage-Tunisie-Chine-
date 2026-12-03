import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { deleteArticle } from "@/lib/actions/admin";
import { DeleteButton } from "@/components/admin/RowActions";
import { Photo } from "@/components/ui/Photo";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Journal" };

export default async function AdminJournalPage() {
  await requireAdminPage();
  const rows = await prisma.article.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Contenu</p>
          <h1 className="display-md mt-3">Journal</h1>
        </div>
        <Link href="/admin/journal/nouveau" className="btn btn-primary">
          Nouvel article
        </Link>
      </header>
      <ul className="divide-y divide-rule border-y border-rule">
        {rows.map((a) => (
          <li key={a.id} className="grid items-center gap-4 py-4 sm:grid-cols-[6rem_1fr_auto]">
            <Photo src={a.coverImage} locale="fr" ratio="4/3" sizes="96px" showCredit={false} />
            <div>
              <Link href={`/admin/journal/${a.id}`} className="font-serif text-2xl hover:text-earth-deep">
                {a.titleFr}
              </Link>
              <p className="mt-1 text-sm text-muted">
                {a.author} · {formatDate(a.publishedAt, "fr", "short")} · {a.published ? "Publié" : "Brouillon"}
              </p>
            </div>
            <div className="flex items-center gap-5 text-sm">
              <Link href={`/admin/journal/${a.id}`} className="link-line">
                Modifier
              </Link>
              <DeleteButton action={deleteArticle.bind(null, a.id)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
