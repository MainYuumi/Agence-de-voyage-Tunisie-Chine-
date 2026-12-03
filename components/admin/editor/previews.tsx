"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Photo } from "@/components/ui/Photo";
import { RichText } from "@/components/ui/RichText";
import { formatDate } from "@/lib/format";
import { resolvePhoto } from "@/lib/images";
import { EDITOR_LANGS } from "@/lib/lang-status";
import { useActiveLang } from "./lang";

function usePreviewLang() {
  const { active } = useActiveLang();
  const { control } = useFormContext();
  const values = (useWatch({ control }) ?? {}) as Record<string, unknown>;
  const lang = EDITOR_LANGS.find((l) => l.suffix === active)!;
  const locale = active.toLowerCase();
  const text = (base: string) => String(values[`${base}${active}`] ?? "");
  return { values, lang, locale, text };
}

function Empty({ children }: { children: string }) {
  return <span className="text-muted">{children}</span>;
}

function Cover({ refValue, locale }: { refValue: unknown; locale: string }) {
  const ref = String(refValue ?? "");
  return ref && resolvePhoto(ref) ? <Photo src={ref} locale={locale} ratio="16/9" sizes="48rem" /> : null;
}

export function ArticlePreview() {
  const { values, lang, locale, text } = usePreviewLang();
  return (
    <article lang={lang.lang} className="mx-auto max-w-2xl space-y-6">
      <p className="caption">Aperçu en {lang.name}</p>
      <h1 className="display-md">{text("title") || <Empty>Titre manquant</Empty>}</h1>
      <p className="text-sm text-muted">
        {String(values.author ?? "") || "Auteur"} · {values.publishedAt ? formatDate(String(values.publishedAt), locale) : ""}
      </p>
      <Cover refValue={values.coverImage} locale={locale} />
      <p className="lead">{text("excerpt")}</p>
      <div className="prose-editorial text-lg leading-[1.8]">{text("body").trim() ? <RichText text={text("body")} /> : <Empty>Texte manquant</Empty>}</div>
    </article>
  );
}

export function ExperiencePreview() {
  const { values, lang, locale, text } = usePreviewLang();
  return (
    <article lang={lang.lang} className="mx-auto max-w-2xl space-y-6">
      <p className="caption">Aperçu en {lang.name}</p>
      <Cover refValue={values.image} locale={locale} />
      <p className="eyebrow">{text("place")}</p>
      <h1 className="display-md">{text("title") || <Empty>Titre manquant</Empty>}</h1>
      <p className="text-sm text-muted">
        {String(values.durationHours ?? "")} h · {String(values.priceEur ?? "")} €
      </p>
      <div className="prose-editorial text-lg leading-relaxed">{text("description").trim() ? <RichText text={text("description")} /> : <Empty>Description manquante</Empty>}</div>
    </article>
  );
}

export function TourPreview() {
  const { values, lang, locale, text } = usePreviewLang();
  const days = (Array.isArray(values.days) ? values.days : []) as Record<string, unknown>[];
  return (
    <article lang={lang.lang} className="mx-auto max-w-2xl space-y-6">
      <p className="caption">Aperçu en {lang.name}</p>
      <Cover refValue={values.heroImage} locale={locale} />
      <h1 className="display-md">{text("title") || <Empty>Titre manquant</Empty>}</h1>
      <p className="lead">{text("subtitle")}</p>
      <div className="prose-editorial text-lg leading-relaxed">{text("description").trim() ? <RichText text={text("description")} /> : <Empty>Description manquante</Empty>}</div>
      <ol className="space-y-4 border-t border-rule pt-6">
        {days.map((d, i) => (
          <li key={i}>
            <p className="font-semibold">
              Jour {i + 1} · {String(d[`title${lang.suffix}`] ?? "") || <Empty>Titre manquant</Empty>}
            </p>
            <p className="text-muted">{String(d[`description${lang.suffix}`] ?? "")}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}

