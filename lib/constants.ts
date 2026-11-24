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

export const REGIONS = ["south", "oases", "sahara", "north", "djerba"] as const;
export type Region = (typeof REGIONS)[number];

export const THEMES = ["ksour", "desert", "oasis", "heritage", "island"] as const;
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
