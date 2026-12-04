import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { TourForm } from "@/components/admin/TourForm";
import type { TourFormInput } from "@/lib/admin-validators";
import type { Theme, TourRegion } from "@/lib/constants";
import { getPhotoUsage } from "@/lib/photo-usage";

export const metadata: Metadata = { title: "Modifier un circuit" };

export default async function EditTourPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const tour = await prisma.tour.findUnique({
    where: { id },
    include: { days: { orderBy: { dayNumber: "asc" } }, images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!tour) notFound();

  const usage = await getPhotoUsage();
  const initial: TourFormInput = {
    slug: tour.slug,
    titleZh: tour.titleZh,
    titleFr: tour.titleFr,
    titleEn: tour.titleEn,
    subtitleZh: tour.subtitleZh,
    subtitleFr: tour.subtitleFr,
    subtitleEn: tour.subtitleEn,
    descriptionZh: tour.descriptionZh,
    descriptionFr: tour.descriptionFr,
    descriptionEn: tour.descriptionEn,
    includedZh: tour.includedZh,
    includedFr: tour.includedFr,
    includedEn: tour.includedEn,
    excludedZh: tour.excludedZh,
    excludedFr: tour.excludedFr,
    excludedEn: tour.excludedEn,
    accommodationsZh: tour.accommodationsZh,
    accommodationsFr: tour.accommodationsFr,
    accommodationsEn: tour.accommodationsEn,
    whyLoveZh: tour.whyLoveZh,
    whyLoveFr: tour.whyLoveFr,
    whyLoveEn: tour.whyLoveEn,
    region: tour.region as TourRegion,
    theme: tour.theme as Theme,
    priceEur: tour.priceEur,
    singleSupplementEur: tour.singleSupplementEur,
    priceTnd: tour.priceTnd / 1000,
    singleSupplementTnd: tour.singleSupplementTnd / 1000,
    heroImage: tour.heroImage,
    published: tour.published,
    featured: tour.featured,
    sortOrder: tour.sortOrder,
    days: tour.days.map((d) => ({
      titleZh: d.titleZh,
      titleFr: d.titleFr,
      titleEn: d.titleEn,
      descriptionZh: d.descriptionZh,
      descriptionFr: d.descriptionFr,
      descriptionEn: d.descriptionEn,
      place: d.place,
      lat: d.lat,
      lng: d.lng,
    })),
    images: tour.images.map((img) => ({
      url: img.url,
      altZh: img.altZh,
      altFr: img.altFr,
      altEn: img.altEn,
      credit: img.credit,
      width: img.width,
      height: img.height,
    })),
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Link href="/admin/circuits" className="caption link-quiet">
            Circuits
          </Link>
          <h1 className="display-md mt-3">{tour.titleFr}</h1>
        </div>
        <Link href={`/fr/circuits/${tour.slug}`} target="_blank" className="link-line text-sm">
          Voir sur le site
        </Link>
      </header>
      <TourForm initial={initial} id={tour.id} usage={usage} />
    </div>
  );
}
