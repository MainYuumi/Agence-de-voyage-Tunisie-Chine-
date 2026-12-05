"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatCny, formatEur } from "@/lib/format";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

type Result = {
  placeType: "desert" | "oasis" | "ksar" | "medina" | "roman" | "coast" | "mountain" | "forest" | "island" | "other";
  uncertain: boolean;
  places: { name: string; confidence: "low" | "medium" | "high"; tours: string[] }[];
  tours: { slug: string; reason: "photo" | "type"; title: string; subtitle: string; region: string; days: number; priceEur: number; photo: { src: string; alt: string } }[];
};

/** Shrinks the picture in the browser before sending (also drops its metadata, GPS position included). */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.85));
}

export function PhotoSearch() {
  const t = useTranslations("photoSearch");
  const c = useTranslations("common");
  const tr = useTranslations("regions");
  const locale = useLocale();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [over, setOver] = useState(false);
  // Uncertain guess: the visitor picks one of the proposed places (null = the overall answer).
  const [chosen, setChosen] = useState<string | null>(null);

  // The preview only lives in this tab's memory.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const errorText = (code: string) =>
    ({ tooLarge: t("errorTooLarge"), type: t("errorType"), rateLimited: t("errorRateLimited"), busy: t("errorBusy"), unclear: t("errorUnclear") })[code] ?? t("errorUnavailable");

  const analyse = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setChosen(null);
    if (!TYPES.includes(file.type)) return setError(t("errorType"));
    if (file.size > MAX_BYTES) return setError(t("errorTooLarge"));
    setPreview(URL.createObjectURL(file));
    setBusy(true);
    try {
      const form = new FormData();
      form.set("photo", await shrink(file), "photo.jpg");
      form.set("locale", locale);
      const res = await fetch("/api/ai/photo", { method: "POST", body: form });
      const data = (await res.json()) as ({ ok: true } & Result) | { ok: false; error: string };
      if (data.ok) setResult(data);
      else setError(errorText(data.error));
    } catch {
      setError(t("errorType"));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  // The circuits of the chosen place, else of the overall answer (the type of place decides).
  const chosenTours = result?.places.find((p) => p.name === chosen)?.tours;
  const visible = result ? (chosenTours ? result.tours.filter((x) => chosenTours.includes(x.slug)) : result.tours.slice(0, 3)) : [];

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void analyse(e.dataTransfer.files[0]);
        }}
        className={`flex flex-col items-center gap-4 border border-dashed p-10 text-center transition-colors ${over ? "border-blue bg-plaster" : "border-blue-deep/50 bg-surface"}`}
      >
        <ImagePlus size={32} strokeWidth={1.25} className="text-blue" aria-hidden />
        <input ref={input} id="photo-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => void analyse(e.target.files?.[0])} />
        <label htmlFor="photo-file" className="btn btn-primary cursor-pointer has-[:focus-visible]:outline">
          {t("choose")}
        </label>
        <p className="text-sm text-muted">{t("drop")}</p>
        <p className="max-w-md text-xs text-muted">{t("limits")}</p>
      </div>

      <div aria-live="polite">
        {busy ? <p className="mt-8 text-muted">{t("analyzing")}</p> : null}
        {error ? (
          <p role="alert" className="field-error mt-8">
            {error}
          </p>
        ) : null}
      </div>

      {result ? (
        <div className="mt-12 grid gap-10 md:grid-cols-12">
          {preview ? (
            <figure className="md:col-span-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob of the visitor's own file */}
              <img src={preview} alt={t("preview")} className="w-full rounded-t-full object-cover" />
            </figure>
          ) : null}
          <div className="md:col-span-8">
            <h2 className="caption">{t("resultTitle")}</h2>
            {result.uncertain && result.places.length > 1 ? (
              <div className="mt-3">
                <p className="text-muted">{t("unsure")}</p>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {result.places.map((p) => (
                    <li key={p.name}>
                      <button
                        type="button"
                        aria-pressed={chosen === p.name}
                        onClick={() => setChosen(chosen === p.name ? null : p.name)}
                        className={`border px-5 py-3 font-serif text-2xl transition-colors ${chosen === p.name ? "border-blue-deep bg-blue-deep text-chaux" : "border-blue-deep/50 bg-surface hover:bg-plaster"}`}
                      >
                        {p.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted">{t("unsureHint")}</p>
              </div>
            ) : result.places.length ? (
              <ul className="mt-3 space-y-1">
                {result.places.map((p) => (
                  <li key={p.name} className="font-serif text-3xl">
                    {p.name} <span className="font-sans text-sm text-muted">· {t(`confidence.${p.confidence}`)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 font-serif text-2xl">{t("noPlace")}</p>
            )}
            <p className="mt-4 text-sm text-muted">
              {t("typeLabel")} : {t(`type.${result.placeType}`)}
            </p>
            <p className="mt-2 text-sm text-muted">{t("disclaimer")}</p>

            <h2 className="mt-10 font-serif text-2xl">{t("toursTitle")}</h2>
            {visible.length ? (
              <ul className="mt-5 grid gap-6 sm:grid-cols-2">
                {visible.map((tour) => (
                  <li key={tour.slug} className="border border-rule bg-surface">
                    <div className="relative aspect-[4/3] bg-rule/40">
                      <Image src={tour.photo.src} alt={tour.photo.alt} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-cover" />
                    </div>
                    <div className="p-5">
                      <p className="caption">
                        {tr(tour.region)} · {c("days", { count: tour.days })}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl leading-tight">
                        <Link href={`/circuits/${tour.slug}`} className="link-line">
                          {tour.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm text-muted">{tour.reason === "photo" ? t("reasonPhoto") : t("reasonType")}</p>
                      <p className="mt-4 text-sm">
                        {c("from")} {formatEur(tour.priceEur, locale)} <span className="text-muted">· {c("indicative", { amount: formatCny(tour.priceEur, locale) })}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-muted">
                {t("noTours")}{" "}
                <Link href="/composer" className="link-line">
                  {t("composerLink")}
                </Link>
              </p>
            )}
            <button type="button" className="btn btn-outline mt-10" onClick={() => input.current?.click()}>
              {t("another")}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
