import { describe, expect, it } from "vitest";
import { isSafeHref, parseMarkdown, stripMarkdown } from "@/lib/markdown";
import { prefixLines, wrapSelection } from "@/components/admin/editor/rich-text-edit";

describe("markdown", () => {
  it("keeps legacy plain paragraphs", () => {
    expect(parseMarkdown("Un.\n\nDeux.")).toEqual([
      { t: "p", c: [{ t: "text", v: "Un." }] },
      { t: "p", c: [{ t: "text", v: "Deux." }] },
    ]);
  });
  it("parses headings, lists, bold, italic and links", () => {
    const b = parseMarkdown("## Titre\n\nUn **gras**, un *italique* et un [lien](https://a.fr).\n\n- a\n- b\n\n1. x\n2. y");
    expect(b.map((x) => x.t)).toEqual(["h", "p", "ul", "ol"]);
    expect(b[1]).toMatchObject({ c: expect.arrayContaining([{ t: "strong", c: [{ t: "text", v: "gras" }] }, { t: "link", href: "https://a.fr", c: [{ t: "text", v: "lien" }] }]) });
    expect(b[2]).toMatchObject({ items: [[{ t: "text", v: "a" }], [{ t: "text", v: "b" }]] });
  });
  it("never keeps unsafe links or HTML", () => {
    expect(isSafeHref("javascript:alert(1)")).toBe(false);
    expect(isSafeHref("//evil.com")).toBe(false);
    expect(isSafeHref("/circuits")).toBe(true);
    expect(JSON.stringify(parseMarkdown("[x](javascript:alert(1))"))).not.toContain("\"link\"");
    expect(JSON.stringify(parseMarkdown("<script>alert(1)</script>"))).toContain("<script>"); // kept as text, rendered escaped by React
  });
  it("strips markup for word counts", () => {
    expect(stripMarkdown("## Titre\n**a** [b](https://x.fr)")).toBe("Titre\na b");
  });
  it("toolbar helpers wrap and prefix", () => {
    expect(wrapSelection("un mot", 3, 6, "**", "**", "x").value).toBe("un **mot**");
    expect(wrapSelection("", 0, 0, "*", "*", "texte").value).toBe("*texte*");
    expect(prefixLines("a\nb", 0, 3, () => "- ", /^-\s+/).value).toBe("- a\n- b");
    expect(prefixLines("- a\n- b", 0, 7, () => "- ", /^-\s+/).value).toBe("a\nb");
    expect(prefixLines("a", 0, 1, () => "## ", /^##\s+/).value).toBe("## a");
  });
});
