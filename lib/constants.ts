import type * as Db from "@prisma/client";

export const LOCALES = ["zh", "fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const ROLES = ["CLIENT", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const BOOKING_STATUSES = ["PENDING", "CONFIRMED", "CANCELLED"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_METHODS = ["WECHAT", "ALIPAY", "UNIONPAY", "CARD"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const REQUEST_STATUSES = ["NEW", "HANDLED"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PAYMENT_STATUSES = ["PENDING", "SUCCEEDED", "FAILED", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** SIMULATED: demo checkout; KONNECT: real gateway (lib/payments.ts). */
export const PAYMENT_PROVIDERS = ["SIMULATED", "KONNECT"] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

/** These lists must match the enums of prisma/schema.prisma exactly: a difference fails type checking. */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
export const ENUMS_MATCH_SCHEMA: [
  Same<Role, Db.Role>,
  Same<BookingStatus, Db.BookingStatus>,
  Same<PaymentMethod, Db.PaymentMethod>,
  Same<RequestStatus, Db.RequestStatus>,
  Same<PaymentStatus, Db.PaymentStatus>,
  Same<PaymentProvider, Db.PaymentProvider>,
] = [true, true, true, true, true, true];

/** The three Tunisias: the filter on /circuits, and the region of each experience. */
export const REGIONS = ["NORD", "SAHEL", "SUD"] as const;
export type Region = (typeof REGIONS)[number];

/** A circuit stays in one region, or crosses all three (the grand tour, shown under every region). */
export const TOUR_REGIONS = [...REGIONS, "TROIS"] as const;
export type TourRegion = (typeof TOUR_REGIONS)[number];

/** Region names in the (French-only) back office. */
export const REGION_FR: Record<string, string> = { NORD: "Le Nord", SAHEL: "Le Sahel", SUD: "Le Sud", TROIS: "Les trois Tunisie" };

/**
 * Best times of year, for the catalogue filter. `snow` = winters when snow may settle on the mountains (never guaranteed);
 * `desert` = the dunes in the mild months (October to April); the others are the usual four seasons.
 */
export const SEASONS = ["snow", "spring", "summer", "autumn", "winter", "desert"] as const;
export type Season = (typeof SEASONS)[number];

export const THEMES = ["ksour", "desert", "oasis", "heritage", "island", "forest", "coast", "grand"] as const;
export type Theme = (typeof THEMES)[number];

export const INTERESTS = [
  "desert",
  "architecture",
  "history",
  "crafts",
  "gastronomy",
  "photography",
  "wellbeing",
  "family",
] as const;
export type Interest = (typeof INTERESTS)[number];

export const BUDGETS = ["b1", "b2", "b3", "b4"] as const;
export type Budget = (typeof BUDGETS)[number];

export const GUIDE_LANGUAGES = ["zh", "fr", "both"] as const;
export type GuideLanguage = (typeof GUIDE_LANGUAGES)[number];

/** Minimum lead time between booking and departure. */
export const MIN_LEAD_DAYS = 14;
/** A client may cancel online only strictly more than this many days before departure. */
export const CANCELLATION_DAYS = 30;
export const MAX_TRAVELERS = 12;

/** Indicative conversion rate, displayed as such. Never used for a charge. */
export const EUR_TO_CNY = 7.8;
