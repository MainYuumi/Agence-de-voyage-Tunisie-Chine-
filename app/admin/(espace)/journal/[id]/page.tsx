import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { ArticleForm } from "@/components/admin/ContentForms";
import type { ArticleFormInput } from "@/lib/admin-validators";
import { toDateInput } from "@/lib/format";
import { getAuthorNames, getPhotoUsage } from "@/lib/photo-usage";

export const metadata: Metadata = { title: "Article" };

/** Handles both /admin/journal/nouveau and /admin/journal/[id]. */
export default async function ArticleEditPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage();
  const { id } = await params;
  const isNew = id === "nouveau";
  const row = isNew ? null : await prisma.article.findUnique({ where: { id } });
  if (!isNew && !row) notFound();

  const [usage, authors] = await Promise.all([getPhotoUsage(), getAuthorNames()]);
  const me = session.user.name ?? "";

  const initial: ArticleFormInput = row
    ? {
        slug: row.slug,
        titleZh: row.titleZh,
        titleFr: row.titleFr,
        titleEn: row.titleEn,
        excerptZh: row.excerptZh,
        excerptFr: row.excerptFr,
        excerptEn: row.excerptEn,
        bodyZh: row.bodyZh,
        bodyFr: row.bodyFr,
        bodyEn: row.bodyEn,
        coverImage: row.coverImage,
        coverCredit: row.coverCredit,
        author: row.author,
        published: row.published,
        publishedAt: toDateInput(row.publishedAt),
      }
    : {
        slug: "",
        titleZh: "",
        titleFr: "",
        titleEn: "",
        excerptZh: "",
        excerptFr: "",
        excerptEn: "",
        bodyZh: "",
        bodyFr: "",
        bodyEn: "",
        coverImage: "",
        coverCredit: "",
        author: authors.includes(me) ? me : "",
        published: false,
        publishedAt: toDateInput(new Date()),
      };

  return (
    <div className="space-y-10">
      <header>
        <Link href="/admin/journal" className="caption link-quiet">
          Journal
        </Link>
        <h1 className="display-md mt-3">{row ? row.titleFr : "Nouvel article"}</h1>
      </header>
      <ArticleForm initial={initial} id={row?.id} usage={usage} authors={authors} />
    </div>
  );
}
