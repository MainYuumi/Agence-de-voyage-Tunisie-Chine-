import type { Region } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { ExperienceForm } from "@/components/admin/ContentForms";
import type { ExperienceFormInput } from "@/lib/admin-validators";
import { getPhotoUsage } from "@/lib/photo-usage";

export const metadata: Metadata = { title: "Expérience" };

const EMPTY: ExperienceFormInput = {
  slug: "",
  titleZh: "",
  titleFr: "",
  titleEn: "",
  descriptionZh: "",
  descriptionFr: "",
  descriptionEn: "",
  placeZh: "",
  placeFr: "",
  placeEn: "",
  durationHours: 3,
  priceEur: 88,
  image: "",
  imageCredit: "",
  region: "SUD",
  published: false,
  sortOrder: 10,
};

/** Handles both /admin/experiences/nouveau and /admin/experiences/[id]. */
export default async function ExperienceEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const isNew = id === "nouveau";
  const row = isNew ? null : await prisma.experience.findUnique({ where: { id } });
  if (!isNew && !row) notFound();

  const usage = await getPhotoUsage();
  const initial: ExperienceFormInput = row
    ? {
        slug: row.slug,
        titleZh: row.titleZh,
        titleFr: row.titleFr,
        titleEn: row.titleEn,
        descriptionZh: row.descriptionZh,
        descriptionFr: row.descriptionFr,
        descriptionEn: row.descriptionEn,
        placeZh: row.placeZh,
        placeFr: row.placeFr,
        placeEn: row.placeEn,
        durationHours: row.durationHours,
        priceEur: row.priceEur,
        image: row.image,
        imageCredit: row.imageCredit,
        region: row.region as Region,
        published: row.published,
        sortOrder: row.sortOrder,
      }
    : EMPTY;

  return (
    <div className="space-y-10">
      <header>
        <Link href="/admin/experiences" className="caption link-quiet">
          Expériences
        </Link>
        <h1 className="display-md mt-3">{row ? row.titleFr : "Nouvelle expérience"}</h1>
      </header>
      <ExperienceForm initial={initial} id={row?.id} usage={usage} />
    </div>
  );
}
