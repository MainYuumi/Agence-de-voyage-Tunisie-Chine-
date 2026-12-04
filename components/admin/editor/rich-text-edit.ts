/** Pure text edits behind the editor toolbar. */
export type Edit = { value: string; start: number; end: number };

/** Wrap the selection (or insert a placeholder) in `before`/`after`. Exported for tests. */
export function wrapSelection(value: string, start: number, end: number, before: string, after: string, placeholder: string): Edit {
  const selected = value.slice(start, end) || placeholder;
  const next = value.slice(0, start) + before + selected + after + value.slice(end);
  return { value: next, start: start + before.length, end: start + before.length + selected.length };
}

/** Prefix every line touched by the selection (headings, lists); toggles the prefix off when all lines have it. */
export function prefixLines(value: string, start: number, end: number, prefix: (i: number) => string, matches: RegExp): Edit {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const nl = value.indexOf("\n", end);
  const lineEnd = nl === -1 ? value.length : nl;
  const lines = value.slice(lineStart, lineEnd).split("\n");
  const allHave = lines.every((l) => matches.test(l));
  const out = lines.map((l, i) => (allHave ? l.replace(matches, "") : prefix(i) + l.replace(/^(#{1,3}\s+|[-*]\s+|\d+[.)]\s+)/, "")));
  const block = out.join("\n");
  const caret = lineStart + block.length;
  return { value: value.slice(0, lineStart) + block + value.slice(lineEnd), start: caret, end: caret };
}
