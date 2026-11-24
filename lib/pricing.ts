/**
 * Price calculation, shared by the booking widget (live preview) and the
 * server (authoritative amount). The server never trusts a client total.
 */
export const OPTION_CODES = [
  "MANDARIN_GUIDE",
  "SINGLE_ROOM",
  "AIRPORT_TRANSFER",
  "CHINESE_CUISINE",
] as const;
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

export type PriceInput = {
  priceEur: number;
  singleSupplementEur: number;
  durationDays: number;
  travelers: number;
  mandarinGuide: boolean;
  singleRooms: number;
  airportTransfer: boolean;
  chineseCuisine: boolean;
};

export type PriceLine = {
  code: OptionCode;
  quantity: number;
  unitEur: number;
  totalEur: number;
};

export type PriceBreakdown = {
  baseEur: number;
  lines: PriceLine[];
  optionsEur: number;
  totalEur: number;
};

export function computePrice(input: PriceInput): PriceBreakdown {
  const travelers = Math.max(1, Math.floor(input.travelers));
  const baseEur = input.priceEur * travelers;
  const lines: PriceLine[] = [];

  if (input.mandarinGuide) {
    const unit = OPTION_PRICES.MANDARIN_GUIDE;
    lines.push({ code: "MANDARIN_GUIDE", quantity: input.durationDays, unitEur: unit, totalEur: unit * input.durationDays });
  }
  const singles = Math.min(Math.max(0, Math.floor(input.singleRooms)), travelers);
  if (singles > 0) {
    const unit = input.singleSupplementEur;
    lines.push({ code: "SINGLE_ROOM", quantity: singles, unitEur: unit, totalEur: unit * singles });
  }
  if (input.airportTransfer) {
    const unit = OPTION_PRICES.AIRPORT_TRANSFER;
    lines.push({ code: "AIRPORT_TRANSFER", quantity: 1, unitEur: unit, totalEur: unit });
  }
  if (input.chineseCuisine) {
    const unit = OPTION_PRICES.CHINESE_CUISINE;
    const qty = travelers * input.durationDays;
    lines.push({ code: "CHINESE_CUISINE", quantity: qty, unitEur: unit, totalEur: unit * qty });
  }

  const optionsEur = lines.reduce((sum, l) => sum + l.totalEur, 0);
  return { baseEur, lines, optionsEur, totalEur: baseEur + optionsEur };
}
