import { z } from "zod";
import { BOOKING_STATUSES, REGIONS, REQUEST_STATUSES, ROLES, THEMES, TOUR_REGIONS } from "./constants";
import { isPhotoKey } from "./images";

/** A photo-library key, or an image on the Unsplash CDN (the only remote host allowed by next/image). */
export const imageRef = z
  .string()
  .trim()
  .min(1, "Image obligatoire")
  .refine((v) => isPhotoKey(v) || /^https:\/\/images\.unsplash\.com\/[\w\-./?=&%]+$/.test(v) || /^\/photos\/[a-z0-9-]+\.webp$/.test(v), {
    message: "Clé de la photothèque, photo du site (/photos/….webp) ou URL https://images.unsplash.com/…",
  });

const req = (max: number) => z.string().trim().min(1, "Obligatoire").max(max, `${max} caractères maximum`);
const slug = z
  .string()
  .trim()
  .min(3, "3 caractères minimum")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Minuscules, chiffres et tirets uniquement");

const tr3 = (max: number) => ({ Zh: req(max), Fr: req(max), En: req(max) });
function translated<K extends string>(key: K, max: number) {
  const f = tr3(max);
  return { [`${key}Zh`]: f.Zh, [`${key}Fr`]: f.Fr, [`${key}En`]: f.En } as Record<`${K}Zh` | `${K}Fr` | `${K}En`, z.ZodString>;
}

export const tourDaySchema = z.object({
  ...translated("title", 120),
  ...translated("description", 2000),
  place: req(120),
  lat: z.coerce.number().min(30, "Latitude hors Tunisie").max(38, "Latitude hors Tunisie"),
  lng: z.coerce.number().min(7, "Longitude hors Tunisie").max(12, "Longitude hors Tunisie"),
});

export const tourImageSchema = z.object({
  url: imageRef,
  ...translated("alt", 200),
  credit: req(80),
  width: z.coerce.number().int().min(100).max(10000),
  height: z.coerce.number().int().min(100).max(10000),
});

export const tourSchema = z.object({
  slug,
  ...translated("title", 120),
  ...translated("subtitle", 240),
  ...translated("description", 6000),
  ...translated("included", 3000),
  ...translated("excluded", 3000),
  ...translated("accommodations", 3000),
  ...translated("whyLove", 2000),
  region: z.enum(TOUR_REGIONS),
  theme: z.enum(THEMES),
  priceEur: z.coerce.number().int().min(100, "Prix trop bas").max(100000),
  singleSupplementEur: z.coerce.number().int().min(0).max(20000),
  // In dinars in the form; stored in millimes (saveTour). The amount charged through Konnect.
  priceTnd: z.coerce.number().int().min(300, "Prix trop bas").max(400000),
  singleSupplementTnd: z.coerce.number().int().min(0).max(80000),
  heroImage: imageRef,
  published: z.boolean(),
  featured: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  days: z.array(tourDaySchema).min(1, "Au moins un jour").max(30),
  images: z.array(tourImageSchema).max(12),
});
export type TourFormInput = z.input<typeof tourSchema>;
export type TourFormOutput = z.output<typeof tourSchema>;

export const experienceSchema = z.object({
  slug,
  ...translated("title", 120),
  ...translated("description", 3000),
  ...translated("place", 80),
  durationHours: z.coerce.number().min(0.5).max(72),
  priceEur: z.coerce.number().int().min(0).max(20000),
  image: imageRef,
  imageCredit: req(80),
  region: z.enum(REGIONS),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});
export type ExperienceFormInput = z.input<typeof experienceSchema>;

export const articleSchema = z.object({
  slug,
  ...translated("title", 160),
  ...translated("excerpt", 400),
  ...translated("body", 20000),
  coverImage: imageRef,
  coverCredit: req(80),
  author: req(80),
  published: z.boolean(),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date AAAA-MM-JJ"),
});
export type ArticleFormInput = z.input<typeof articleSchema>;

export const bookingStatusSchema = z.object({ id: z.string().cuid(), status: z.enum(BOOKING_STATUSES) });
export const requestUpdateSchema = z.object({
  id: z.string().cuid(),
  kind: z.enum(["custom", "contact"]),
  status: z.enum(REQUEST_STATUSES),
  reply: z.string().trim().max(5000).optional(),
  sendEmail: z.boolean().optional(),
});
export const roleSchema = z.object({ id: z.string().cuid(), role: z.enum(ROLES) });
