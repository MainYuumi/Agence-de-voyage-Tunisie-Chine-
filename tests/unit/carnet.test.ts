import { PDFDocument } from "pdf-lib";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import { buildCarnet, carnetFilename, wrapText, type CarnetData } from "@/lib/carnet";

const data: CarnetData = {
  reference: "JS-2027-ABC123",
  clientName: "李雯 Li Wen",
  tourTitle: "Sahara privé à Douz",
  tourSlug: "sahara-prive-douz",
  startDate: new Date("2027-03-10T00:00:00Z"),
  durationDays: 3,
  travelers: 2,
  status: "CONFIRMED",
  options: [{ code: "MANDARIN_GUIDE", quantity: 3 }],
  days: [
    { dayNumber: 1, title: "Arrivée à Tozeur", place: "Tozeur", text: "Accueil à l’aéroport et route vers la palmeraie. Dîner aux flambeaux. 抵达托泽尔，前往棕榈林。" },
    { dayNumber: 2, title: "Les dunes", place: "Douz", text: "Une longue journée dans les dunes. ".repeat(40) },
    { dayNumber: 3, title: "Départ", place: "Tozeur", text: "Retour." },
  ],
  accommodations: ["Tozeur · demeure dans la palmeraie (2 nuits)"],
  included: ["Transferts privés", "Guide francophone"],
  excluded: ["Vols internationaux"],
};

describe("wrapText", () => {
  const measure = (s: string) => [...s].length * 10;
  it("wraps words at spaces and keeps explicit line breaks", () => {
    expect(wrapText("one two three four", measure, 100)).toEqual(["one two", "three four"]);
    expect(wrapText("a\n\nb", measure, 100)).toEqual(["a", "", "b"]);
  });
  it("breaks Chinese text anywhere", () => {
    expect(wrapText("抵达托泽尔前往棕榈林", measure, 50)).toEqual(["抵达托泽尔", "前往棕榈林"]);
  });
  it("never loops on a word wider than the line", () => {
    const lines = wrapText("supercalifragilistic", measure, 50);
    expect(lines.join("")).toBe("supercalifragilistic");
  });
});

describe("buildCarnet", () => {
  it.each(["zh", "fr", "en"])("produces a readable PDF in %s, several pages for a long programme", async (locale) => {
    const bytes = await buildCarnet(data, locale, "Bienvenue Li Wen !\n\n欢迎。");
    expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBeGreaterThanOrEqual(2);
    // The whole font is embedded, compressed: a notebook stays small enough to email.
    expect(bytes.length).toBeLessThan(2_500_000);
  });

  it("copes with characters the font lacks, and with no welcome note", async () => {
    const odd = { ...data, days: [{ dayNumber: 1, title: "Jour 😀 \u0000", place: "Ⓧ", text: "𝒳 text" }] };
    const bytes = await buildCarnet(odd, "fr", "");
    expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThanOrEqual(1);
  });

  it("names the file after the booking and the language", () => {
    expect(carnetFilename("JS-2027-ABC123", "zh")).toBe("carnet-JS-2027-ABC123-zh.pdf");
    expect(carnetFilename("../x y", "fr")).not.toMatch(/[\/ ]/);
  });
});
