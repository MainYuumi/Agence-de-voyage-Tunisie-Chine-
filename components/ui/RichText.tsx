import type { ReactNode } from "react";
import { parseMarkdown, type Inline } from "@/lib/markdown";

function inline(nodes: Inline[]): ReactNode[] {
  return nodes.map((n, i) => {
    switch (n.t) {
      case "text":
        return n.v;
      case "strong":
        return <strong key={i}>{inline(n.c)}</strong>;
      case "em":
        return <em key={i}>{inline(n.c)}</em>;
      case "link": {
        const external = /^https?:/i.test(n.href);
        return (
          <a key={i} href={n.href} className="link-line" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {inline(n.c)}
          </a>
        );
      }
    }
  });
}

/** Renders the editor's markdown subset (and legacy plain paragraphs) as elements; never HTML. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseMarkdown(text).map((b, i) => {
        switch (b.t) {
          case "p":
            return <p key={i}>{inline(b.c)}</p>;
          case "h":
            return b.level === 2 ? <h2 key={i}>{inline(b.c)}</h2> : <h3 key={i}>{inline(b.c)}</h3>;
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it)}</li>
                ))}
              </ol>
            );
        }
      })}
    </>
  );
}
