import "server-only";
import { photoSrc, resolvePhoto } from "../images";
import { pick, tr } from "../localized";
import { prisma } from "../prisma";
import type { Catalogue } from "./compose";

/** Real circuits, days and experiences, in the visitor's language: all the composer may draw from. */
export async function loadCatalogue(locale: string): Promise<Catalogue> {
  const [tours, experiences] = await Promise.all([
    prisma.tour.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
      include: { days: { orderBy: { dayNumber: "asc" }, include: { lodging: { select: { name: true, published: true } } } }, images: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.experience.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const photo = (ref: string, fallbackAlt: string) => {
    const known = resolvePhoto(ref);
    return { src: photoSrc(ref), alt: known ? pick(known.alt, locale) : fallbackAlt };
  };

  return {
    tours: tours.map((t) => {
      const title = tr(t, "title", locale);
      const refs = [t.heroImage, ...t.images.map((i) => i.url)].filter((r, i, all) => r && all.indexOf(r) === i);
      return {
        slug: t.slug,
        title,
        region: t.region,
        theme: t.theme,
        durationDays: t.durationDays,
        priceEur: t.priceEur,
        photos: refs.map((r) => photo(r, title)),
        days: t.days.map((d) => ({ dayNumber: d.dayNumber, title: tr(d, "title", locale), place: d.place, lat: d.lat, lng: d.lng, ...(d.lodging?.published ? { lodging: d.lodging.name } : {}) })),
      };
    }),
    experiences: experiences.map((e) => ({
      slug: e.slug,
      title: tr(e, "title", locale),
      place: tr(e, "place", locale),
      region: e.region,
      durationHours: e.durationHours,
      priceEur: e.priceEur,
      photo: photo(e.image, tr(e, "title", locale)),
      keywords: `${e.titleEn} ${e.descriptionEn} ${e.placeEn}`.toLowerCase(),
    })),
  };
}
