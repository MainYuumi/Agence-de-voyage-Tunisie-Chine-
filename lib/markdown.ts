/**
 * Minimal, safe markdown subset used by the admin editor: ## and ### headings,
 * **bold**, *italic*, - and 1. lists, [links](url). Plain paragraphs separated
 * by a blank line (the legacy format) are valid input. No HTML is ever emitted:
 * the parser returns a small tree that React renders as elements.
 */
export type Inline = { t: "text"; v: string } | { t: "strong"; c: Inline[] } | { t: "em"; c: Inline[] } | { t: "link"; href: string; c: Inline[] };
export type Block =
  | { t: "p"; c: Inline[] }
  | { t: "h"; level: 2 | 3; c: Inline[] }
  | { t: "ul" | "ol"; items: Inline[][] };

/** Only web links, mailto, site-relative paths and anchors are kept. */
export function isSafeHref(href: string): boolean {
  return /^(https?:\/\/[^\s]+|mailto:[^\s]+|\/(?!\/)[^\s]*|#[^\s]*)$/i.test(href);
}

const PATTERNS: { re: RegExp; make: (m: RegExpExecArray) => Inline }[] = [
  { re: /\[([^\]]+)\]\(([^)\s]+)\)/, make: (m) => (isSafeHref(m[2]) ? { t: "link", href: m[2], c: parseInline(m[1]) } : { t: "text", v: m[1] }) },
  { re: /\*\*([^*]+?)\*\*/, make: (m) => ({ t: "strong", c: parseInline(m[1]) }) },
  { re: /\*([^*\s][^*]*?)\*/, make: (m) => ({ t: "em", c: parseInline(m[1]) }) },
];

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let rest = text;
  while (rest) {
    let best: { index: number; m: RegExpExecArray; make: (m: RegExpExecArray) => Inline } | null = null;
    for (const p of PATTERNS) {
      const m = p.re.exec(rest);
      if (m && (!best || m.index < best.index)) best = { index: m.index, m, make: p.make };
    }
    if (!best) {
      out.push({ t: "text", v: rest });
      break;
    }
    if (best.index > 0) out.push({ t: "text", v: rest.slice(0, best.index) });
    out.push(best.make(best.m));
    rest = rest.slice(best.index + best.m[0].length);
  }
  return out;
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { t: "ul" | "ol"; items: Inline[][] } | null = null;
  const flushPara = () => {
    if (para.length) blocks.push({ t: "p", c: parseInline(para.join(" ")) });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
    if (heading) {
      flushPara();
      flushList();
      blocks.push({ t: "h", level: heading[1].length === 3 ? 3 : 2, c: parseInline(heading[2]) });
    } else if (bullet || numbered) {
      flushPara();
      const kind = bullet ? "ul" : "ol";
      if (list && list.t !== kind) flushList();
      list ??= { t: kind, items: [] };
      list.items.push(parseInline((bullet ?? numbered)![1]));
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return blocks;
}

/** Text without markup, for word counts. */
export function stripMarkdown(source: string): string {
  return source
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,3}\s+/gm, "")
    .replace(/^\s*(?:[-*]|\d+[.)])\s+/gm, "")
    .replace(/\*\*?([^*]+)\*\*?/g, "$1");
}
