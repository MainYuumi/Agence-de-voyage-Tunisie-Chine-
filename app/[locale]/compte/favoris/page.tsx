import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Link } from "@/i18n/navigation";
import { RemoveFavoriteButton } from "@/components/account/RemoveFavoriteButton";
import { ArchPhoto } from "@/components/sbs/ArchPhoto";
import { Price } from "@/components/ui/Price";
import { prisma } from "@/lib/prisma";
import { resolvePhoto } from "@/lib/images";
import { pick, tr } from "@/lib/localized";

type Props = { params: Promise<{ locale: string }> };

export default async function FavoritesPage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) return null;

  const [t, c, items] = await Promise.all([
    getTranslations({ locale, namespace: "account" }),
    getTranslations({ locale, namespace: "common" }),
    prisma.wishlist.findMany({
      where: { userId: session.user.id, tour: { published: true } },
      include: { tour: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (items.length === 0) {
    return (
      <div className="max-w-xl">
        <p className="lead">{t("noWishlist")}</p>
        <Link href="/circuits" className="btn btn-primary mt-8">
          {t("browse")}
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ tour }) => {
        const known = resolvePhoto(tour.heroImage);
        const image = { src: known?.src ?? tour.heroImage, alt: known ? pick(known.alt, locale) : tr(tour, "title", locale), width: known?.width ?? 1080, height: known?.height ?? 1350, credit: known?.credit ?? "", place: known?.place ?? { zh: "", fr: "", en: "" } };
        return (
          <li key={tour.id}>
            <Link href={`/circuits/${tour.slug}`} className="group block">
              <ArchPhoto image={image} sizes="(min-width: 1024px) 30vw, 50vw" aspect="aspect-[4/5]" />
              <p className="caption mt-5">{c("days", { count: tour.durationDays })}</p>
              <p className="mt-2 font-serif text-3xl group-hover:text-earth-deep">{tr(tour, "title", locale)}</p>
            </Link>
            <div className="mt-5 flex items-end justify-between gap-4 border-t border-rule pt-5">
              <Price amount={tour.priceEur} locale={locale} />
              <RemoveFavoriteButton tourId={tour.id} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
