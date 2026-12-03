import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/admin";
import { TourForm } from "@/components/admin/TourForm";
import type { TourFormInput } from "@/lib/admin-validators";
import { eurToMillimes } from "@/lib/pricing";

export const metadata: Metadata = { title: "Nouveau circuit" };

const EMPTY: TourFormInput = {
  slug: "",
  titleZh: "",
  titleFr: "",
  titleEn: "",
  subtitleZh: "",
  subtitleFr: "",
  subtitleEn: "",
  descriptionZh: "",
  descriptionFr: "",
  descriptionEn: "",
  includedZh: "",
  includedFr: "",
  includedEn: "",
  excludedZh: "",
  excludedFr: "",
  excludedEn: "",
  accommodationsZh: "",
  accommodationsFr: "",
  accommodationsEn: "",
  whyLoveZh: "",
  whyLoveFr: "",
  whyLoveEn: "",
  region: "SUD",
  theme: "desert",
  priceEur: 3880,
  singleSupplementEur: 580,
  priceTnd: eurToMillimes(3880) / 1000,
  singleSupplementTnd: eurToMillimes(580) / 1000,
  heroImage: "",
  published: false,
  featured: false,
  sortOrder: 10,
  days: [],
  images: [],
};

export default async function NewTourPage() {
  await requireAdminPage();
  return (
    <div className="space-y-10">
      <header>
        <Link href="/admin/circuits" className="caption link-quiet">
          Circuits
        </Link>
        <h1 className="display-md mt-3">Nouveau circuit</h1>
        <p className="mt-2 text-sm text-muted">Le circuit est créé en brouillon tant que « Publié » n’est pas coché.</p>
      </header>
      <TourForm initial={EMPTY} />
    </div>
  );
}
