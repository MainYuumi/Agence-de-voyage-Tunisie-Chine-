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
/** Optional while the content is a draft; `strict` (published) makes it required. */
const txt = (strict: boolean, max: number) => (strict ? req(max) : z.string().trim().max(max, `${max} caractères maximum`));
const slug = z
  .string()
  .trim()
  .min(3, "3 caractères minimum")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Minuscules, chiffres et tirets uniquement");

function translated<K extends string>(key: K, max: number, strict: boolean) {
  return { [`${key}Zh`]: txt(strict, max), [`${key}Fr`]: txt(strict, max), [`${key}En`]: txt(strict, max) } as Record<`${K}Zh` | `${K}Fr` | `${K}En`, z.ZodString>;
}

/** The French title is the only text a draft needs (listings and the slug are built from it). */
const draftTitle = (max: number) => ({ titleFr: req(max) });

const imageRefLax = z
  .string()
  .trim()
  .refine((v) => v === "" || isPhotoKey(v) || /^https:\/\/images\.unsplash\.com\/[\w\-./?=&%]+$/.test(v), {
    message: "Clé de la photothèque ou URL https://images.unsplash.com/…",
  });

/**
 * Drafts may be incomplete; as soon as `published` is true the strict schema
 * (every language, every field) must pass too. Same rule on the client and in
 * the server actions, so a published item can never have an empty language.
 */
function draftable<L extends z.ZodTypeAny>(lax: L, strict: z.ZodTypeAny): L {
  return lax.superRefine((data, ctx) => {
    if (!(data as { published?: boolean }).published) return;
    const res = strict.safeParse(data);
    if (res.success) return;
    for (const issue of res.error.issues) ctx.addIssue({ code: z.ZodIssueCode.custom, message: issue.message, path: issue.path });
  }) as unknown as L;
}

const tourDayShape = (strict: boolean) => ({
  ...translated("title", 120, strict),
  ...translated("description", 2000, strict),
  place: txt(strict, 120),
  lat: z.coerce.number().min(30, "Latitude hors Tunisie").max(38, "Latitude hors Tunisie"),
  lng: z.coerce.number().min(7, "Longitude hors Tunisie").max(12, "Longitude hors Tunisie"),
});
export const tourDaySchema = z.object(tourDayShape(true));

const tourImageShape = (strict: boolean) => ({
  url: strict ? imageRef : imageRefLax,
  ...translated("alt", 200, strict),
  credit: txt(strict, 80),
  width: z.coerce.number().int().min(100).max(10000),
  height: z.coerce.number().int().min(100).max(10000),
});
export const tourImageSchema = z.object(tourImageShape(true));

const tourShape = (strict: boolean) => ({
  slug,
  ...translated("title", 120, strict),
  ...translated("subtitle", 240, strict),
  ...translated("description", 6000, strict),
  ...translated("included", 3000, strict),
  ...translated("excluded", 3000, strict),
  ...translated("accommodations", 3000, strict),
  ...translated("whyLove", 2000, strict),
  region: z.enum(TOUR_REGIONS),
  theme: z.enum(THEMES),
  priceEur: z.coerce.number().int().min(100, "Prix trop bas").max(100000),
  singleSupplementEur: z.coerce.number().int().min(0).max(20000),
  // In dinars in the form; stored in millimes (saveTour). The amount charged through Konnect.
  priceTnd: z.coerce.number().int().min(300, "Prix trop bas").max(400000),
  singleSupplementTnd: z.coerce.number().int().min(0).max(80000),
  heroImage: strict ? imageRef : imageRefLax,
  published: z.boolean(),
  featured: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  days: z
    .array(z.object(tourDayShape(strict)))
    .min(strict ? 1 : 0, "Au moins un jour")
    .max(30),
  images: z.array(z.object(tourImageShape(strict))).max(12),
});
const tourStrict = z.object(tourShape(true));
export const tourSchema = draftable(z.object({ ...tourShape(false), ...draftTitle(120) }), tourStrict);
export type TourFormInput = z.input<typeof tourSchema>;
export type TourFormOutput = z.output<typeof tourSchema>;

const experienceShape = (strict: boolean) => ({
  slug,
  ...translated("title", 120, strict),
  ...translated("description", 3000, strict),
  ...translated("place", 80, strict),
  durationHours: z.coerce.number().min(0.5).max(72),
  priceEur: z.coerce.number().int().min(0).max(20000),
  image: strict ? imageRef : imageRefLax,
  imageCredit: txt(strict, 80),
  region: z.enum(REGIONS),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});
export const experienceSchema = draftable(z.object({ ...experienceShape(false), ...draftTitle(120) }), z.object(experienceShape(true)));
export type ExperienceFormInput = z.input<typeof experienceSchema>;

const articleShape = (strict: boolean) => ({
  slug,
  ...translated("title", 160, strict),
  ...translated("excerpt", 400, strict),
  ...translated("body", 20000, strict),
  coverImage: strict ? imageRef : imageRefLax,
  coverCredit: txt(strict, 80),
  author: txt(strict, 80),
  published: z.boolean(),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date AAAA-MM-JJ"),
});
export const articleSchema = draftable(z.object({ ...articleShape(false), ...draftTitle(160) }), z.object(articleShape(true)));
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
