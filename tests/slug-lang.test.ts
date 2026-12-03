import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slug";
import { langStatus } from "@/lib/lang-status";
import { searchPhotos } from "@/components/admin/editor/photo-search";
import { errorPaths, firstErrorLang } from "@/components/admin/editor/error-paths";

describe("slugify", () => {
  it("removes accents and punctuation", () => {
    expect(slugify("Sahara privé à Douz : l’aventure !")).toBe("sahara-prive-a-douz-l-aventure");
    expect(slugify("  Œuvres & Cœur  ")).toBe("oeuvres-coeur");
  });
  it("is empty for non-latin titles and capped at 80 characters", () => {
    expect(slugify("杜兹")).toBe("");
    expect(slugify("a".repeat(120)).length).toBe(80);
  });
});

describe("langStatus", () => {
  it("flags empty translatable fields per language, at any depth", () => {
    const s = langStatus({ slug: "x", titleZh: "中", titleFr: "Fr", titleEn: " ", days: [{ titleZh: "", titleFr: "a", titleEn: "b", place: "" }] });
    expect(s.Zh).toEqual({ complete: false, missing: ["days.0.titleZh"] });
    expect(s.Fr.complete).toBe(true);
    expect(s.En.missing).toEqual(["titleEn"]);
  });
  it("is complete when there is nothing to translate", () => {
    expect(langStatus({ region: "SUD" }).Zh.complete).toBe(true);
  });
});

describe("photo search", () => {
  it("finds photos by place in any language, ignoring accents and case", () => {
    expect(searchPhotos("DOUZ").some((r) => r.key === "douzDune")).toBe(true);
    expect(searchPhotos("杜兹").some((r) => r.key === "douzDune")).toBe(true);
    expect(searchPhotos("zzzz-inconnu")).toHaveLength(0);
    expect(searchPhotos("")).not.toHaveLength(0);
  });
});

describe("error helpers", () => {
  it("lists error paths and picks the language to show", () => {
    const paths = errorPaths({ titleEn: { message: "x" }, days: [{ titleZh: { message: "y" } }], slug: { message: "z" } });
    expect(paths).toEqual(["titleEn", "days.0.titleZh", "slug"]);
    expect(firstErrorLang(paths, "Fr")).toBe("En");
    expect(firstErrorLang(paths, "Zh")).toBe("Zh");
    expect(firstErrorLang(["slug"], "Fr")).toBeNull();
  });
});
