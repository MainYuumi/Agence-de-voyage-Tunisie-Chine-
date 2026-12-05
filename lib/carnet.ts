import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { CANCELLATION_DAYS, type Locale } from "./constants";
import { addDays, formatDate, splitLines, splitParagraphs } from "./format";
import { tr } from "./localized";
import { prisma } from "./prisma";
import { CONTACT, DEMO_MODE } from "./site";

/**
 * Travel notebook (PDF): the booking and the real programme of the circuit, in the client's language.
 * One font for the three languages: Noto Sans SC (SIL OFL, see docs/credits.md), cut down to Latin, punctuation and the
 * 6 763 GB 2312 characters, without layout tables (assets/fonts, 2.2 MB; docs/credits.md says how it was cut).
 * No AI here: the text comes from the database, plus the note the administrator writes and reads before sending.
 */

export type CarnetData = {
  reference: string;
  clientName: string;
  tourTitle: string;
  tourSlug: string;
  startDate: Date;
  durationDays: number;
  travelers: number;
  status: string;
  options: { code: string; quantity: number }[];
  days: { dayNumber: number; title: string; place: string; text: string }[];
  accommodations: string[];
  included: string[];
  excluded: string[];
};

/** Reads the booking and its circuit in `locale`. Null when the booking does not exist. */
export async function loadCarnetData(bookingId: string, locale: string): Promise<CarnetData | null> {
  const b = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { user: { select: { name: true } }, options: true, tour: { include: { days: { orderBy: { dayNumber: "asc" } } } } },
  });
  if (!b) return null;
  return {
    reference: b.reference,
    clientName: b.user.name,
    tourTitle: tr(b.tour, "title", locale),
    tourSlug: b.tour.slug,
    startDate: b.startDate,
    durationDays: b.tour.durationDays,
    travelers: b.travelers,
    status: b.status,
    options: b.options.map((o) => ({ code: o.code, quantity: o.quantity })),
    days: b.tour.days.map((d) => ({ dayNumber: d.dayNumber, title: tr(d, "title", locale), place: d.place, text: tr(d, "description", locale) })),
    accommodations: splitLines(tr(b.tour, "accommodations", locale)),
    included: splitLines(tr(b.tour, "included", locale)),
    excluded: splitLines(tr(b.tour, "excluded", locale)),
  };
}

type Words = {
  title: string;
  agency: string;
  reference: string;
  traveller: string;
  dates: string;
  travelers: string;
  options: string;
  none: string;
  welcome: string;
  programme: string;
  day: (n: number) => string;
  accommodations: string;
  included: string;
  excluded: string;
  practical: string;
  practicalItems: string[];
  contact: string;
  demo: string;
  page: (n: number, total: number) => string;
  optionNames: Record<string, string>;
};

const WORDS: Record<Locale, Words> = {
  fr: {
    title: "Carnet de voyage",
    agency: "Jasmin Secret · 茉莉秘境",
    reference: "Référence",
    traveller: "Voyageur",
    dates: "Dates",
    travelers: "Nombre de voyageurs",
    options: "Options réservées",
    none: "Aucune",
    welcome: "Un mot de notre équipe",
    programme: "Votre programme",
    day: (n) => `Jour ${n}`,
    accommodations: "Hébergements",
    included: "Ce qui est inclus",
    excluded: "Ce qui n’est pas inclus",
    practical: "Informations pratiques",
    practicalItems: [
      "Documents : passeport en cours de validité. Vérifiez les formalités d’entrée en Tunisie auprès des autorités avant le départ.",
      "Monnaie : le dinar tunisien (TND). Le dinar ne sort pas du pays : changez ce qu’il vous faut sur place.",
      "Électricité : 230 V, prises de type C et E.",
      "Heure : UTC+1 toute l’année, sans changement d’heure.",
      `Annulation en ligne : possible plus de ${CANCELLATION_DAYS} jours avant le départ, depuis votre espace client.`,
    ],
    contact: "Une question pendant le voyage ? Écrivez-nous",
    demo: "Projet universitaire : document de démonstration, aucune réservation réelle.",
    page: (n, total) => `Page ${n} / ${total}`,
    optionNames: { MANDARIN_GUIDE: "Guide mandarinophone", SINGLE_ROOM: "Chambre individuelle", AIRPORT_TRANSFER: "Transfert aéroport", CHINESE_CUISINE: "Cuisine chinoise" },
  },
  en: {
    title: "Travel notebook",
    agency: "Jasmin Secret · 茉莉秘境",
    reference: "Reference",
    traveller: "Traveller",
    dates: "Dates",
    travelers: "Number of travellers",
    options: "Booked options",
    none: "None",
    welcome: "A word from our team",
    programme: "Your programme",
    day: (n) => `Day ${n}`,
    accommodations: "Accommodation",
    included: "What is included",
    excluded: "What is not included",
    practical: "Practical information",
    practicalItems: [
      "Documents: a valid passport. Check the entry requirements for Tunisia with the authorities before you leave.",
      "Currency: the Tunisian dinar (TND). The dinar may not leave the country: change what you need on the spot.",
      "Electricity: 230 V, type C and E sockets.",
      "Time: UTC+1 all year, no clock change.",
      `Online cancellation: possible more than ${CANCELLATION_DAYS} days before departure, from your account.`,
    ],
    contact: "A question during the trip? Write to us",
    demo: "University project: demonstration document, no real booking.",
    page: (n, total) => `Page ${n} / ${total}`,
    optionNames: { MANDARIN_GUIDE: "Mandarin-speaking guide", SINGLE_ROOM: "Single room", AIRPORT_TRANSFER: "Airport transfer", CHINESE_CUISINE: "Chinese cuisine" },
  },
  zh: {
    title: "旅行手册",
    agency: "茉莉秘境 · Jasmin Secret",
    reference: "订单号",
    traveller: "旅客",
    dates: "日期",
    travelers: "旅客人数",
    options: "已订可选服务",
    none: "无",
    welcome: "团队寄语",
    programme: "您的行程",
    day: (n) => `第 ${n} 天`,
    accommodations: "住宿",
    included: "费用包含",
    excluded: "费用不含",
    practical: "实用信息",
    practicalItems: [
      "证件：有效护照。出发前请向主管部门核实入境突尼斯的手续。",
      "货币：突尼斯第纳尔（TND）。第纳尔不得带出境，请在当地按需兑换。",
      "电压：230 V，C 型与 E 型插座。",
      "时间：全年 UTC+1，不实行夏令时。",
      `在线取消：出发前超过 ${CANCELLATION_DAYS} 天，可在个人中心操作。`,
    ],
    contact: "旅途中有任何问题，请联系我们",
    demo: "高校课程项目：演示文件，并非真实预订。",
    page: (n, total) => `第 ${n} / ${total} 页`,
    optionNames: { MANDARIN_GUIDE: "中文导游", SINGLE_ROOM: "单人间", AIRPORT_TRANSFER: "机场接送", CHINESE_CUISINE: "中餐" },
  },
};

const COLORS = { deep: rgb(0x0b / 255, 0x3d / 255, 0x6e / 255), blue: rgb(0x0f / 255, 0x5b / 255, 0xa7 / 255), ink: rgb(0x0e / 255, 0x22 / 255, 0x38 / 255), muted: rgb(0x4b / 255, 0x65 / 255, 0x84 / 255), rule: rgb(0xd6 / 255, 0xe2 / 255, 0xee / 255), peche: rgb(0xfb / 255, 0xf1 / 255, 0xe6 / 255) };

const PAGE = { w: 595.28, h: 841.89, margin: 56 };
const FONT_PATH = join(process.cwd(), "assets", "fonts", "NotoSansSC-Regular-subset.ttf");

/** Break opportunities: any character of a CJK text, spaces in the others. */
const TOKEN = /[⺀-鿿＀-￯　-〿]|[^\s⺀-鿿＀-￯　-〿]+|\s+/g;

/** Lines of at most `width` points. Exported for the tests. */
export function wrapText(text: string, measure: (s: string) => number, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = "";
    for (const token of paragraph.match(TOKEN) ?? []) {
      if (!line.trim() && /^\s+$/.test(token)) continue;
      if (line && measure(line + token) > width && token.trim()) {
        lines.push(line.trimEnd());
        line = token.trimStart();
      } else line += token;
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

/** Glyphs the font does not have would make the PDF fail: they are replaced by a space. */
const charSets = new WeakMap<PDFFont, Set<number>>();
function printable(text: string, font: PDFFont): string {
  let supported = charSets.get(font);
  if (!supported) charSets.set(font, (supported = new Set(font.getCharacterSet())));
  // The font's typographic apostrophe is full-width (CJK): between Latin letters, a plain one reads better.
  const latin = text.normalize("NFC").replace(/(?<=[A-Za-zÀ-ɏ])[‘’](?=[A-Za-zÀ-ɏ])/g, "'");
  return [...latin].map((ch) => (ch === "\n" || supported.has(ch.codePointAt(0)!) ? ch : " ")).join("");
}

class Writer {
  page!: PDFPage;
  y = 0;
  private pages: PDFPage[] = [];
  constructor(
    readonly doc: PDFDocument,
    readonly font: PDFFont,
  ) {
    this.addPage();
  }
  addPage() {
    this.page = this.doc.addPage([PAGE.w, PAGE.h]);
    this.pages.push(this.page);
    this.y = PAGE.h - PAGE.margin;
  }
  get width() {
    return PAGE.w - PAGE.margin * 2;
  }
  ensure(height: number) {
    if (this.y - height < PAGE.margin + 20) this.addPage();
  }
  measure = (size: number) => (s: string) => this.font.widthOfTextAtSize(printable(s, this.font), size);
  /** Wrapped paragraph. */
  text(text: string, o: { size?: number; color?: ReturnType<typeof rgb>; indent?: number; gap?: number; lineHeight?: number } = {}) {
    const size = o.size ?? 10.5;
    const lh = size * (o.lineHeight ?? 1.5);
    const indent = o.indent ?? 0;
    for (const line of wrapText(printable(text, this.font), this.measure(size), this.width - indent)) {
      this.ensure(lh);
      this.y -= lh;
      if (line) this.page.drawText(line, { x: PAGE.margin + indent, y: this.y + size * 0.2, size, font: this.font, color: o.color ?? COLORS.ink });
    }
    this.y -= o.gap ?? 4;
  }
  heading(text: string) {
    this.ensure(60);
    this.y -= 14;
    this.text(text, { size: 15, color: COLORS.deep, gap: 2 });
    this.page.drawLine({ start: { x: PAGE.margin, y: this.y }, end: { x: PAGE.w - PAGE.margin, y: this.y }, thickness: 0.6, color: COLORS.rule });
    this.y -= 8;
  }
  bullets(items: string[]) {
    for (const item of items) {
      this.ensure(16);
      const top = this.y;
      this.text(item, { indent: 12, gap: 2 });
      this.page.drawCircle({ x: PAGE.margin + 3, y: top - 7.5, size: 1.6, color: COLORS.blue });
    }
    this.y -= 4;
  }
  /** Footer on every page, once the page count is known. */
  footers(words: Words, reference: string) {
    this.pages.forEach((page, i) => {
      const line = `Jasmin Secret · ${reference}`;
      const label = words.page(i + 1, this.pages.length);
      page.drawLine({ start: { x: PAGE.margin, y: 40 }, end: { x: PAGE.w - PAGE.margin, y: 40 }, thickness: 0.5, color: COLORS.rule });
      page.drawText(printable(line, this.font), { x: PAGE.margin, y: 26, size: 8, font: this.font, color: COLORS.muted });
      const w = this.font.widthOfTextAtSize(printable(label, this.font), 8);
      page.drawText(printable(label, this.font), { x: PAGE.w - PAGE.margin - w, y: 26, size: 8, font: this.font, color: COLORS.muted });
    });
  }
}

/** Builds the PDF. `note` is the administrator's welcome text (optional, plain text). */
export async function buildCarnet(data: CarnetData, locale: string, note: string): Promise<Uint8Array> {
  const lang: Locale = locale === "fr" || locale === "en" ? locale : "zh";
  const w = WORDS[lang];
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  // Whole font (about 1.4 MB once compressed): pdf-lib's subsetting loses glyphs of this font. The font has no
  // GSUB/GPOS tables on purpose: with them fontkit swapped digits for full-width glyphs in Latin-only text.
  const font = await doc.embedFont(await readFile(FONT_PATH), { subset: false });
  doc.setTitle(`${w.title} · ${data.tourTitle}`);
  doc.setAuthor("Jasmin Secret");
  doc.setCreator("Jasmin Secret");
  doc.setLanguage(lang === "zh" ? "zh-Hans" : lang);

  const out = new Writer(doc, font);
  const first = out.page;

  // Cover band.
  first.drawRectangle({ x: 0, y: PAGE.h - 190, width: PAGE.w, height: 190, color: COLORS.peche });
  first.drawRectangle({ x: 0, y: PAGE.h - 5, width: PAGE.w, height: 5, color: COLORS.blue });
  out.y = PAGE.h - 70;
  out.text(w.agency, { size: 12, color: COLORS.muted, gap: 10 });
  out.text(w.title, { size: 12, color: COLORS.blue, gap: 4 });
  out.text(data.tourTitle, { size: 26, color: COLORS.deep, lineHeight: 1.25, gap: 6 });
  out.y = PAGE.h - 205;

  const endDate = addDays(data.startDate, Math.max(0, data.durationDays - 1));
  const optionList = data.options.length ? data.options.map((o) => `${w.optionNames[o.code] ?? o.code}${o.quantity > 1 ? ` × ${o.quantity}` : ""}`).join(", ") : w.none;
  const rows: [string, string][] = [
    [w.traveller, data.clientName],
    [w.reference, data.reference],
    [w.dates, `${formatDate(data.startDate, lang)} → ${formatDate(endDate, lang)}`],
    [w.travelers, String(data.travelers)],
    [w.options, optionList],
  ];
  for (const [label, value] of rows) {
    out.ensure(20);
    const top = out.y;
    out.text(label, { size: 9, color: COLORS.muted, gap: 0 });
    out.y = top;
    out.text(value, { size: 10.5, indent: 150, gap: 6 });
  }

  const welcome = splitParagraphs(note.trim()).join("\n\n");
  if (welcome) {
    out.heading(w.welcome);
    out.text(welcome, { size: 11, lineHeight: 1.6 });
  }

  out.heading(w.programme);
  data.days.forEach((d) => {
    out.ensure(70);
    out.y -= 6;
    out.text(`${w.day(d.dayNumber)} · ${formatDate(addDays(data.startDate, d.dayNumber - 1), lang, "short")} · ${d.place}`, { size: 9.5, color: COLORS.blue, gap: 1 });
    out.text(d.title, { size: 12.5, color: COLORS.deep, gap: 2 });
    out.text(d.text, { size: 10.5, color: COLORS.ink, gap: 6 });
  });

  if (data.accommodations.length) {
    out.heading(w.accommodations);
    out.bullets(data.accommodations);
  }
  if (data.included.length) {
    out.heading(w.included);
    out.bullets(data.included);
  }
  if (data.excluded.length) {
    out.heading(w.excluded);
    out.bullets(data.excluded);
  }

  out.heading(w.practical);
  out.bullets(w.practicalItems);
  out.text(`${w.contact} : ${CONTACT.email} · WeChat ${CONTACT.wechatId} · ${CONTACT.phone}`, { size: 10.5, color: COLORS.deep, gap: 8 });
  if (DEMO_MODE) out.text(w.demo, { size: 9, color: COLORS.muted });

  out.footers(w, data.reference);
  return doc.save();
}

export function carnetFilename(reference: string, locale: string): string {
  return `carnet-${reference}-${locale}.pdf`.replace(/[^A-Za-z0-9._-]/g, "-");
}
