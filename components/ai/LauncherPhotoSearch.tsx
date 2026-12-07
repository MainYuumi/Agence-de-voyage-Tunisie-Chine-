"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Camera, ImagePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { PHOTO_TYPES, searchByPhoto, type PhotoResult } from "./photo-upload";

/** 8 MB for the file picked: it is shrunk in the browser before it is sent (the server still refuses more than 5 MB). */
const MAX_BYTES = 8 * 1024 * 1024;

type Phase = "pick" | "ready" | "busy" | "done" | "error";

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
  const heading = useRef<HTMLHeadingElement>(null);
  const files = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  // Each step moves the focus to its heading: the keyboard and screen reader follow the panel.
  useEffect(() => heading.current?.focus(), [phase]);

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

  const archPreview = preview ? (
    <div className="relative mx-auto w-full max-w-[16rem] overflow-hidden rounded-t-[999px] border border-blue-deep bg-surface" style={{ aspectRatio: "4 / 5" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob of the visitor's own file, never uploaded to the server's disk */}
      <img src={preview} alt={t("psPreview")} className={`h-full w-full object-cover ${phase === "busy" ? "ps-scan" : ""}`} />
    </div>
  ) : null;

  return (
    <div data-testid="launcher-photo" className="mx-auto w-full max-w-[26rem]">
      <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-2 text-sm text-blue-deep hover:underline">
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
        {t("psBack")}
      </button>

      {phase === "pick" || (phase === "error" && !file) ? (
        <>
          <h2 ref={heading} tabIndex={-1} className="mt-3 font-serif text-[1.65rem] leading-tight outline-none">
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
            className={`mt-5 flex flex-col items-center gap-4 border border-dashed p-7 text-center transition-colors ${over ? "border-blue bg-plaster" : "border-blue-deep/50 bg-surface"}`}
          >
            <ImagePlus size={30} strokeWidth={1.25} className="text-blue" aria-hidden />
            <input ref={files} id="launcher-photo-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
            <input ref={camera} id="launcher-photo-camera" type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
            <div className="flex flex-wrap items-center justify-center gap-3">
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
          <p className="mt-3 text-xs text-muted">{t("psPrivacy")}</p>
          {phase === "error" ? (
            <p role="alert" className="field-error mt-5">
              {errorText(error ?? "")}
            </p>
          ) : null}
        </>
      ) : null}

      {phase === "ready" && file ? (
        <>
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-3 font-serif text-[1.65rem] leading-tight outline-none">
            {t("psReadyTitle")}
          </h2>
          {archPreview}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary" onClick={() => void analyse(file)}>
              {t("psFind")}
              <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
            </button>
            <button type="button" className="btn btn-outline" onClick={reset}>
              {t("psChange")}
            </button>
          </div>
          <p className="mt-3 text-xs text-muted">{t("psPrivacy")}</p>
        </>
      ) : null}

      {phase === "busy" ? (
        <div aria-live="polite">
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-3 font-serif text-[1.65rem] leading-tight outline-none">
            {t("psSearching")}
          </h2>
          {archPreview}
        </div>
      ) : null}

      {phase === "error" && file ? (
        <>
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-3 font-serif text-[1.65rem] leading-tight outline-none">
            {t("psErrorTitle")}
          </h2>
          {archPreview}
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
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-3 font-serif text-[1.65rem] leading-tight outline-none">
            {place ? t("psProbable") : t("psNoPlaceTitle")}
          </h2>
          {archPreview}

          {place ? (
            <div className="mt-5">
              <p data-testid="photo-place" className="font-serif text-3xl leading-tight">
                {place.name}
              </p>
              <p className="mt-1 text-sm text-muted">
                {place.region ? `${r(place.region)} · ` : ""}
                {p(`confidence.${place.confidence}`)}
              </p>
              <p className="mt-1 text-xs text-muted">{p("disclaimer")}</p>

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
