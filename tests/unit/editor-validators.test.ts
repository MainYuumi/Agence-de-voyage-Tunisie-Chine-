import { describe, expect, it } from "vitest";
import { articleSchema, experienceSchema, tourSchema } from "@/lib/admin-validators";

const article = {
  slug: "mon-article",
  titleZh: "中",
  titleFr: "Titre",
  titleEn: "Title",
  excerptZh: "中",
  excerptFr: "Chapô",
  excerptEn: "Lead",
  bodyZh: "中",
  bodyFr: "Texte",
  bodyEn: "Text",
  coverImage: "douzDune",
  coverCredit: "Waldemar Brandt",
  author: "Yasmine Dhaou",
  published: true,
  publishedAt: "2026-12-03",
};

describe("draft / publish rules", () => {
  it("accepts a complete published article", () => {
    expect(articleSchema.safeParse(article).success).toBe(true);
  });
  it("accepts an incomplete draft (only slug and French title required)", () => {
    const draft = { ...article, published: false, titleZh: "", titleEn: "", bodyEn: "", coverImage: "", author: "" };
    expect(articleSchema.safeParse(draft).success).toBe(true);
    expect(articleSchema.safeParse({ ...draft, titleFr: "" }).success).toBe(false);
  });
  it("blocks publication while a language is empty, pointing at the field", () => {
    const res = articleSchema.safeParse({ ...article, bodyEn: "" });
    expect(res.success).toBe(false);
    if (!res.success) expect(res.error.issues.map((i) => i.path.join("."))).toContain("bodyEn");
  });
  it("blocks publication without a photo", () => {
    expect(articleSchema.safeParse({ ...article, coverImage: "" }).success).toBe(false);
  });
  it("rejects an unknown photo even in a draft", () => {
    expect(articleSchema.safeParse({ ...article, published: false, coverImage: "pas-une-photo" }).success).toBe(false);
  });
  it("applies the same rule to experiences and tours", () => {
    const exp = {
      slug: "balade", titleZh: "中", titleFr: "Fr", titleEn: "", descriptionZh: "", descriptionFr: "", descriptionEn: "", placeZh: "", placeFr: "", placeEn: "",
      durationHours: 3, priceEur: 88, image: "", imageCredit: "", region: "SUD", published: false, sortOrder: 1,
    };
    expect(experienceSchema.safeParse(exp).success).toBe(true);
    expect(experienceSchema.safeParse({ ...exp, published: true }).success).toBe(false);
    const tour = { ...Object.fromEntries(["title", "subtitle", "description", "included", "excluded", "accommodations", "whyLove"].flatMap((k) => ["Zh", "Fr", "En"].map((l) => [`${k}${l}`, ""]))),
      slug: "circuit", titleFr: "Fr", region: "SUD", theme: "desert", priceEur: 3880, singleSupplementEur: 0, priceTnd: 12000, singleSupplementTnd: 0, heroImage: "", published: false, featured: false, sortOrder: 1, days: [], images: [] };
    expect(tourSchema.safeParse(tour).success).toBe(true);
    expect(tourSchema.safeParse({ ...tour, published: true }).success).toBe(false);
  });
});
