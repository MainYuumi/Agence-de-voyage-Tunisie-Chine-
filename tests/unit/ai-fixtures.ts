import type { Catalogue, CatalogueTour } from "@/lib/ai/compose";

/** A small catalogue shaped like the real one: a circuit per region, the grand tour, and a few experiences. */
const photo = (name: string) => ({ src: `/photos/${name}.webp`, alt: name });
const day = (dayNumber: number, place: string, lat: number, lng: number) => ({ dayNumber, title: `Étape ${dayNumber}`, place, lat, lng });

export const NORD: CatalogueTour = {
  slug: "kroumirie",
  title: "Kroumirie",
  region: "NORD",
  theme: "forest",
  durationDays: 5,
  priceEur: 3880,
  photos: [photo("k1"), photo("k2")],
  days: [day(1, "Tabarka", 36.95, 8.75), day(2, "Aïn Draham", 36.77, 8.69), day(3, "Bulla Regia", 36.56, 8.76), day(4, "Dougga", 36.42, 9.22), day(5, "Tunis", 36.8, 10.18)],
};
export const SAHEL: CatalogueTour = {
  slug: "sahel",
  title: "Sahel",
  region: "SAHEL",
  theme: "coast",
  durationDays: 4,
  priceEur: 3280,
  photos: [photo("s1")],
  days: [day(1, "Sousse", 35.83, 10.64), day(2, "Monastir", 35.78, 10.82), day(3, "Mahdia", 35.5, 11.06), day(4, "El Jem", 35.3, 10.71)],
};
export const SUD: CatalogueTour = {
  slug: "sahara",
  title: "Sahara",
  region: "SUD",
  theme: "desert",
  durationDays: 6,
  priceEur: 4880,
  photos: [photo("d1"), photo("d2"), photo("d3")],
  days: [day(1, "Tozeur", 33.92, 8.13), day(2, "Chebika", 34.32, 7.95), day(3, "Douz", 33.46, 9.02), day(4, "Matmata", 33.54, 9.97), day(5, "Tataouine", 32.93, 10.45), day(6, "Djerba", 33.8, 10.85)],
};
export const GRAND: CatalogueTour = {
  slug: "trois",
  title: "Les trois Tunisie",
  region: "TROIS",
  theme: "grand",
  durationDays: 6,
  priceEur: 5880,
  photos: [photo("g1")],
  days: [day(1, "Dougga", 36.42, 9.22), day(2, "Tunis", 36.8, 10.18), day(3, "Mahdia", 35.5, 11.06), day(4, "El Jem", 35.3, 10.71), day(5, "Tozeur", 33.92, 8.13), day(6, "Douz", 33.46, 9.02)],
};

export const CATALOGUE: Catalogue = {
  tours: [NORD, SAHEL, SUD, GRAND],
  experiences: [
    { slug: "nuit-desert", title: "Nuit dans le désert", place: "Douz", region: "SUD", durationHours: 12, priceEur: 288, photo: photo("e1"), keywords: "a night in the desert camp dunes camel douz" },
    { slug: "poterie", title: "Poterie", place: "Guellala", region: "SUD", durationHours: 3, priceEur: 88, photo: photo("e2"), keywords: "pottery craft workshop potters djerba" },
    { slug: "chenes-lieges", title: "Chênes-lièges", place: "Aïn Draham", region: "NORD", durationHours: 5, priceEur: 98, photo: photo("e3"), keywords: "hike through cork oak forest" },
    { slug: "amphitheatre", title: "Concert à El Jem", place: "El Jem", region: "SAHEL", durationHours: 3, priceEur: 188, photo: photo("e4"), keywords: "concert roman amphitheatre el jem history" },
  ],
};

export const PARAMS = { regions: [] as never[], days: 7, month: null, adventure: 50, nature: 50, interests: [] as never[], budgetEur: null, travelers: 2 };
