"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Camera, ImagePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { PHOTO_TYPES, searchByPhoto, type PhotoResult } from "./photo-upload";

/** 8 MB for the file picked: it is shrunk in the browser before it is sent (the server still refuses more than 5 MB). */
const MAX_BYTES = 8 * 1024 * 1024;

type Phase = "pick" | "ready" | "busy" | "done" | "error";

/** Three quiet dots: the only loading indicator of the panel (opacity only, still with reduced motion). */
export function Dots({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`loading-dots inline-flex items-center gap-1.5 ${className}`}>
      <i />
      <i />
      <i />
    </span>
  );
}

/**
 * Search by photo inside the launcher panel. Same request as the page /recherche-photo (`searchByPhoto` → /api/ai/photo:
 * same checks, same hourly limit); nothing is kept, the preview only lives in this tab's memory.
 * `onGo` receives a path ("/circuits/slug" or "/circuits?circuits=a,b&lieu=…").
 */
export function LauncherPhotoSearch({ locale, onBack, onGo }: { locale: string; onBack: () => void; onGo: (href: string) => void }) {
  const t = useTranslations("composer");
  const p = useTranslations("photoSearch");
  const r = useTranslations("regions");
  const [phase, setPhase] = useState<Phase>("pick");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<PhotoResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState(0);
  const [over, setOver] = useState(false);
  // The postcard turns once, when the answer arrives (CSS transition on transform; none with reduced motion).
  const [flipped, setFlipped] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const files = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  // Each step moves the focus to its heading: the keyboard and screen reader follow the panel.
  useEffect(() => heading.current?.focus(), [phase]);
  useEffect(() => {
    if (phase !== "done") return setFlipped(false);
    const id = window.requestAnimationFrame(() => window.requestAnimationFrame(() => setFlipped(true)));
    return () => window.cancelAnimationFrame(id);
  }, [phase, result]);

  const errorText = (code: string) =>
    ({
      tooLarge: t("psErrorTooLarge"),
      type: p("errorType"),
      rateLimited: p("errorRateLimited"),
      busy: p("errorBusy"),
      unclear: p("errorUnclear"),
    })[code] ?? p("errorUnavailable");

  const fail = (code: string) => {
    setError(code);
    setPhase("error");
  };

  const choose = (next: File | undefined) => {
    if (!next) return;
    if (!PHOTO_TYPES.includes(next.type)) return fail("type");
    if (next.size > MAX_BYTES) return fail("tooLarge");
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setResult(null);
    setPicked(0);
    setPhase("ready");
  };

  const analyse = async (target: File) => {
    setPhase("busy");
    const data = await searchByPhoto(target, locale);
    if (!data.ok) return fail(data.error);
    setResult(data);
    setPicked(0);
    setFlipped(false);
    setPhase("done");
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setPhase("pick");
    if (files.current) files.current.value = "";
    if (camera.current) camera.current.value = "";
  };

  const place = result?.places[picked];
  const others = result ? result.places.map((x, i) => ({ x, i })).filter(({ i }) => i !== picked).slice(0, 2) : [];
  const tourOf = (slug: string) => result?.tours.find((x) => x.slug === slug);

  /** The picture in a polaroid frame, slightly tilted (static). */
  const polaroid = preview ? (
    <div className="mx-auto w-full max-w-[15rem] -rotate-2 bg-surface p-3 pb-9 shadow-[0_14px_28px_-16px_rgba(11,61,110,0.5)] ring-1 ring-rule">
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob of the visitor's own file, never uploaded to the server's disk */}
      <img src={preview} alt={t("psPreview")} className="aspect-square w-full object-cover" />
    </div>
  ) : null;

  return (
    <div data-testid="launcher-photo" className="mx-auto w-full max-w-[26rem]">
      <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-2 text-sm text-blue-deep hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
        {t("psBack")}
      </button>

      {phase === "pick" || (phase === "error" && !file) ? (
        <>
          <h2 ref={heading} tabIndex={-1} className="mt-3 font-serif text-2xl leading-tight outline-none">
            {t("psTitle")}
          </h2>
          <p className="mt-2 text-muted">{t("psLead")}</p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              choose(e.dataTransfer.files[0]);
            }}
            className="mx-auto mt-5 w-full max-w-[17rem] -rotate-2 bg-surface p-3 pb-6 shadow-[0_14px_28px_-16px_rgba(11,61,110,0.5)] ring-1 ring-rule"
          >
            <div className={`flex flex-col items-center gap-3 border border-dashed px-4 py-8 text-center transition-colors ${over ? "border-blue bg-plaster" : "border-blue-deep/40"}`}>
              <ImagePlus size={30} strokeWidth={1.25} className="text-blue" aria-hidden />
              <input ref={files} id="launcher-photo-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
              <input ref={camera} id="launcher-photo-camera" type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <label htmlFor="launcher-photo-file" className="btn btn-primary cursor-pointer has-[:focus-visible]:outline">
                  {t("psChoose")}
                </label>
                {/* Only where the main input is a finger: the camera of a phone. Elsewhere "capture" is ignored. */}
                <label htmlFor="launcher-photo-camera" className="btn btn-outline hidden cursor-pointer [@media(pointer:coarse)]:inline-flex">
                  <Camera size={16} strokeWidth={1.4} aria-hidden />
                  {t("psCamera")}
                </label>
              </div>
              <p className="text-sm text-muted">{t("psDrop")}</p>
              <p className="text-xs text-muted">{t("psLimits")}</p>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-muted">{t("psPrivacy")}</p>
          {phase === "error" ? (
            <p role="alert" className="field-error mt-5">
              {errorText(error ?? "")}
            </p>
          ) : null}
        </>
      ) : null}

      {phase === "ready" && file ? (
        <>
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-3 font-serif text-2xl leading-tight outline-none">
            {t("psReadyTitle")}
          </h2>
          {polaroid}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary" onClick={() => void analyse(file)}>
              {t("psFind")}
              <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
            </button>
            <button type="button" className="btn btn-outline" onClick={reset}>
              {t("psChange")}
            </button>
          </div>
          <p className="mt-4 text-center text-xs text-muted">{t("psPrivacy")}</p>
        </>
      ) : null}

      {phase === "busy" ? (
        <div aria-live="polite">
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-3 font-serif text-2xl leading-tight outline-none">
            {t("psSearching")}
          </h2>
          {polaroid}
          <Dots className="mt-6 justify-center text-blue" />
        </div>
      ) : null}

      {phase === "error" && file ? (
        <>
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-3 font-serif text-2xl leading-tight outline-none">
            {t("psErrorTitle")}
          </h2>
          {polaroid}
          <p role="alert" className="field-error mt-5">
            {errorText(error ?? "")}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => void analyse(file)}>
              {t("psRetry")}
            </button>
            <button type="button" className="btn btn-outline" onClick={reset}>
              {t("psChange")}
            </button>
          </div>
        </>
      ) : null}

      {phase === "done" && result ? (
        <div aria-live="polite">
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-3 font-serif text-2xl leading-tight outline-none">
            {place ? t("psProbable") : t("psNoPlaceTitle")}
          </h2>
          {place ? (
            <div data-flipped={flipped ? "" : undefined} className="postcard mx-auto w-full max-w-[22rem]">
              <div className="postcard-inner">
                <div className="postcard-face" aria-hidden>
                  {polaroid}
                </div>
                <div className="postcard-face postcard-back">
                  <div className="relative h-full border border-rule bg-[#fffdf8] p-5 shadow-[0_14px_28px_-18px_rgba(11,61,110,0.5)]">
                    <span aria-hidden className="absolute inset-y-5 left-1/2 hidden border-l border-rule" />
                    <div data-testid="photo-stamp" className="postmark absolute right-4 top-4 max-w-[60%] rotate-[-6deg] border-2 border-blue-deep/70 px-2.5 py-1.5 text-center font-serif text-xs leading-tight text-blue-deep">
                      <span className="block">{t("psStampLabel")}</span>
                      <span className="block text-sm [overflow-wrap:anywhere]">
                        {place.name}
                        {place.nameZh && place.nameZh !== place.name ? ` · ${place.nameZh}` : ""}
                      </span>
                    </div>
                    <p data-testid="photo-place" className="mt-16 font-serif text-3xl leading-tight [overflow-wrap:anywhere]">
                      {place.name}
                    </p>
                    <p className="mt-2 text-sm text-ink">
                      {place.region ? `${r(place.region)} · ` : ""}
                      {p(`confidence.${place.confidence}`)}
                    </p>
                    <p className="mt-3 text-xs text-muted">{p("disclaimer")}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {place ? (
            <div className="mt-6">
              {others.length ? (
                <div className="mt-5">
                  <p className="text-sm text-muted">{t("psOthers")}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {others.map(({ x, i }) => (
                      <li key={x.name}>
                        <button type="button" onClick={() => setPicked(i)} className="border border-blue-deep/50 bg-surface px-4 py-2 font-serif text-lg transition-colors hover:bg-plaster">
                          {x.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {place.through.length ? (
                <button
                  type="button"
                  className="btn btn-primary mt-6"
                  onClick={() =>
                    onGo(
                      place.through.length === 1
                        ? `/circuits/${place.through[0]}`
                        : `/circuits?circuits=${place.through.join(",")}&lieu=${encodeURIComponent(place.name)}`,
                    )
                  }
                >
                  {t("psSeeTours", { place: place.name })}
                  <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
                </button>
              ) : (
                <div className="mt-6">
                  <p data-testid="photo-no-tour" className="text-ink">
                    {t("psNoThrough", { place: place.name })}
                  </p>
                  {place.nearby.length ? (
                    <>
                      <p className="mt-3 text-sm text-muted">{place.region ? t("psNearbyRegion", { region: r(place.region) }) : t("psNearbyType")}</p>
                      <ul className="mt-2 space-y-2">
                        {place.nearby.map((slug) => (
                          <li key={slug}>
                            <button type="button" onClick={() => onGo(`/circuits/${slug}`)} className="link-line text-left font-serif text-xl">
                              {tourOf(slug)?.title ?? slug}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5">
              <p data-testid="photo-unknown">{t("psUnknown")}</p>
            </div>
          )}

          <button type="button" className="btn btn-outline mt-6" onClick={reset}>
            {t("psAnother")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
