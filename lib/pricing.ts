/**
 * Price calculation, shared by the booking widget (live preview) and the
 * server (authoritative amount). The server never trusts a client total.
 *
 * Two currencies, same rules: euros (shown on the site, with the indicative yuan amount)
 * and Tunisian dinars in millimes (1 TND = 1000 millimes), the amount charged through Konnect.
 * Tours store both prices; option prices in dinars follow the fixed rate below.
 */
export const OPTION_CODES = ["MANDARIN_GUIDE", "SINGLE_ROOM", "AIRPORT_TRANSFER", "CHINESE_CUISINE"] as const;
export type OptionCode = (typeof OPTION_CODES)[number];

/** Unit prices in EUR, chosen to avoid the digit 4. */
export const OPTION_PRICES = {
  /** Per day, for the whole group. */
  MANDARIN_GUIDE: 128,
  /** Per room: the tour's own single supplement applies. */
  SINGLE_ROOM: 0,
  /** Round trip, for the whole group. */
  AIRPORT_TRANSFER: 168,
  /** Per traveller per day. */
  CHINESE_CUISINE: 38,
} as const satisfies Record<OptionCode, number>;

/**
 * Fixed rate used to set dinar prices: option prices, and the suggested price of a new tour
 * (the admin can change a tour's dinar price). A booking keeps the amounts computed when it was made.
 */
export const TND_PER_EUR = 3.4;

/**
 * Euros → millimes at TND_PER_EUR, rounded to the dinar. Computed as eur × 34 / 10 (an integer
 * divided by 10, never a half: 34 × eur is even), the same formula as the migration's SQL.
 */
export function eurToMillimes(eur: number): number {
  return Math.round((eur * Math.round(TND_PER_EUR * 10)) / 10) * 1000;
}

/** Option unit prices in millimes. */
export const OPTION_PRICES_TND = {
  MANDARIN_GUIDE: eurToMillimes(OPTION_PRICES.MANDARIN_GUIDE),
  SINGLE_ROOM: 0,
  AIRPORT_TRANSFER: eurToMillimes(OPTION_PRICES.AIRPORT_TRANSFER),
  CHINESE_CUISINE: eurToMillimes(OPTION_PRICES.CHINESE_CUISINE),
} as const satisfies Record<OptionCode, number>;

/** What the traveller chose: the same for both currencies. */
export type PriceChoices = {
  durationDays: number;
  travelers: number;
  mandarinGuide: boolean;
  singleRooms: number;
  airportTransfer: boolean;
  chineseCuisine: boolean;
};

export type PriceInput = PriceChoices & { priceEur: number; singleSupplementEur: number };
export type PriceInputTnd = PriceChoices & { priceTnd: number; singleSupplementTnd: number };

export type PriceLine = { code: OptionCode; quantity: number; unitEur: number; totalEur: number };
export type PriceBreakdown = { baseEur: number; lines: PriceLine[]; optionsEur: number; totalEur: number };

export type PriceLineTnd = { code: OptionCode; quantity: number; unitTnd: number; totalTnd: number };
export type PriceBreakdownTnd = { baseTnd: number; lines: PriceLineTnd[]; optionsTnd: number; totalTnd: number };

type Units = { perTraveller: number; singleSupplement: number; options: Record<OptionCode, number> };
type Line = { code: OptionCode; quantity: number; unit: number; total: number };

function breakdown(c: PriceChoices, u: Units): { base: number; lines: Line[]; options: number; total: number } {
  const travelers = Math.max(1, Math.floor(c.travelers));
  const base = u.perTraveller * travelers;
  const lines: Line[] = [];
  const add = (code: OptionCode, quantity: number, unit: number) => lines.push({ code, quantity, unit, total: unit * quantity });

  if (c.mandarinGuide) add("MANDARIN_GUIDE", c.durationDays, u.options.MANDARIN_GUIDE);
  const singles = Math.min(Math.max(0, Math.floor(c.singleRooms)), travelers);
  if (singles > 0) add("SINGLE_ROOM", singles, u.singleSupplement);
  if (c.airportTransfer) add("AIRPORT_TRANSFER", 1, u.options.AIRPORT_TRANSFER);
  if (c.chineseCuisine) add("CHINESE_CUISINE", travelers * c.durationDays, u.options.CHINESE_CUISINE);

  const options = lines.reduce((sum, l) => sum + l.total, 0);
  return { base, lines, options, total: base + options };
}

export function computePrice(input: PriceInput): PriceBreakdown {
  const b = breakdown(input, { perTraveller: input.priceEur, singleSupplement: input.singleSupplementEur, options: OPTION_PRICES });
  return {
    baseEur: b.base,
    lines: b.lines.map((l) => ({ code: l.code, quantity: l.quantity, unitEur: l.unit, totalEur: l.total })),
    optionsEur: b.options,
    totalEur: b.total,
  };
}

/** The same booking in millimes (server side: the amount sent to Konnect). */
export function computePriceTnd(input: PriceInputTnd): PriceBreakdownTnd {
  const b = breakdown(input, { perTraveller: input.priceTnd, singleSupplement: input.singleSupplementTnd, options: OPTION_PRICES_TND });
  return {
    baseTnd: b.base,
    lines: b.lines.map((l) => ({ code: l.code, quantity: l.quantity, unitTnd: l.unit, totalTnd: l.total })),
    optionsTnd: b.options,
    totalTnd: b.total,
  };
}
