"use client";

import { useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Bold, Eye, Heading2, Heading3, Italic, Link as LinkIcon, List, ListOrdered, Pencil } from "lucide-react";
import { RichText } from "@/components/ui/RichText";
import { isSafeHref } from "@/lib/markdown";
import { prefixLines, wrapSelection, type Edit } from "./rich-text-edit";

export function RichTextEditor({ id, name, lang, rows, invalid }: { id: string; name: string; lang: string; rows: number; invalid: boolean }) {
  const { register, setValue, control } = useFormContext();
  const value = (useWatch({ control, name }) as string | undefined) ?? "";
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const [preview, setPreview] = useState(false);
  const field = register(name);

  const apply = (edit: Edit) => {
    setValue(name, edit.value, { shouldDirty: true, shouldValidate: false });
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.setSelectionRange(edit.start, edit.end);
    });
  };
  const sel = () => ({ s: ref.current?.selectionStart ?? value.length, e: ref.current?.selectionEnd ?? value.length });

  const tools: { label: string; icon: typeof Bold; run: () => void }[] = [
    { label: "Titre", icon: Heading2, run: () => apply(prefixLines(value, sel().s, sel().e, () => "## ", /^##\s+/)) },
    { label: "Sous-titre", icon: Heading3, run: () => apply(prefixLines(value, sel().s, sel().e, () => "### ", /^###\s+/)) },
    { label: "Gras", icon: Bold, run: () => apply(wrapSelection(value, sel().s, sel().e, "**", "**", "texte en gras")) },
    { label: "Italique", icon: Italic, run: () => apply(wrapSelection(value, sel().s, sel().e, "*", "*", "texte en italique")) },
    { label: "Liste à puces", icon: List, run: () => apply(prefixLines(value, sel().s, sel().e, () => "- ", /^-\s+/)) },
    { label: "Liste numérotée", icon: ListOrdered, run: () => apply(prefixLines(value, sel().s, sel().e, (i) => `${i + 1}. `, /^\d+[.)]\s+/)) },
    {
      label: "Lien",
      icon: LinkIcon,
      run: () => {
        const href = window.prompt("Adresse du lien (https://…, mailto:… ou /page)");
        if (!href) return;
        if (!isSafeHref(href.trim())) {
          window.alert("Adresse non valide : utilisez https://…, mailto:… ou un chemin commençant par /.");
          return;
        }
        const { s, e } = sel();
        apply(wrapSelection(value, s, e, "[", `](${href.trim()})`, "texte du lien"));
      },
    },
  ];

  return (
    <div className={`border bg-surface ${invalid ? "border-danger" : "border-rule"}`}>
      <div className="flex flex-wrap items-center gap-1 border-b border-rule p-1.5" role="toolbar" aria-label="Mise en forme">
        {tools.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.label}
            aria-label={t.label}
            disabled={preview}
            onClick={t.run}
            className="inline-flex h-9 w-9 items-center justify-center text-ink hover:bg-sand disabled:opacity-30"
          >
            <t.icon size={17} strokeWidth={1.5} aria-hidden />
          </button>
        ))}
        <button
          type="button"
          aria-pressed={preview}
          onClick={() => setPreview((p) => !p)}
          className="ml-auto inline-flex h-9 items-center gap-2 px-3 text-sm text-ink hover:bg-sand"
        >
          {preview ? <Pencil size={15} strokeWidth={1.5} aria-hidden /> : <Eye size={15} strokeWidth={1.5} aria-hidden />}
          {preview ? "Modifier" : "Aperçu"}
        </button>
      </div>
      <textarea
        id={id}
        lang={lang}
        rows={rows}
        hidden={preview}
        className="block w-full resize-y border-0 bg-transparent px-4 py-3 text-base leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sea"
        aria-invalid={invalid || undefined}
        {...field}
        ref={(el) => {
          field.ref(el);
          ref.current = el;
        }}
      />
      {preview ? (
        <div lang={lang} className="prose-editorial min-h-32 px-4 py-4 text-base leading-relaxed">
          {value.trim() ? <RichText text={value} /> : <p className="text-muted">Rien à afficher.</p>}
        </div>
      ) : null}
    </div>
  );
}
