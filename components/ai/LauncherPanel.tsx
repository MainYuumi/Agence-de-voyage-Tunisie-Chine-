"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { ArrowUp, Camera, Info, Mic, Pencil, Square, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dots, LauncherPhotoSearch } from "./LauncherPhotoSearch";
import { useDictation } from "./useDictation";

export type LauncherPhoto = { src: string; alt: string; credit: string };

const MIN_CHARS = 4;
const MAX_ROWS_PX = 132;
type Tab = "write" | "speak" | "photo";

/**
 * Photo credit: a small "i" (16 px, white at 70 %) in the bottom right corner of the arch; the credit shows on hover and on
 * keyboard focus (and on tap, which focuses the button). The credit also stays in the legal notice (docs/credits.md).
 */
function CreditInfo({ text }: { text: string }) {
  const id = useId();
  return (
    <span className="group absolute bottom-0.5 right-0.5 z-10">
      <button
        type="button"
        aria-label={text}
        aria-describedby={id}
        className="flex h-11 w-11 items-center justify-center rounded-full text-chaux/70 transition-colors hover:text-chaux focus-visible:text-chaux focus-visible:outline focus-visible:outline-2 focus-visible:outline-chaux"
      >
        <Info size={16} strokeWidth={1.75} aria-hidden className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" />
      </button>
      <span
        id={id}
        role="tooltip"
        data-testid="photo-credit"
        className="pointer-events-none absolute bottom-full right-1 mb-0.5 hidden w-max max-w-[14rem] rounded bg-ink px-2.5 py-1.5 text-xs leading-snug text-chaux shadow-lg group-focus-within:block group-hover:block"
      >
        {text}
      </span>
    </span>
  );
}

/**
 * Inside of the floating "Compose my trip" panel: the arch photo with its title, the tabs (write, speak, photo), the
 * suggestions, and the input bar glued to the bottom (a pill that grows with the text, microphone and photo inside,
 * a round blue send button). One calm effect only: the postcard of the photo result (LauncherPhotoSearch).
 * The sentence is handed to /composer by `onSubmit`: the AI, Turnstile and the hourly limit stay there.
 */
export function LauncherPanel({
  photo,
  suggestionPhotos,
  count,
  locale,
  titleId,
  onClose,
  onSubmit,
  onGo,
}: {
  photo: LauncherPhoto;
  suggestionPhotos: string[];
  count: number;
  locale: string;
  titleId: string;
  onClose: () => void;
  onSubmit: (text: string) => void;
  onGo: (href: string) => void;
}) {
  const t = useTranslations("composer");
  const [tab, setTab] = useState<Tab>("write");
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const base = useRef("");
  const tabButtons = useRef<Record<Tab, HTMLButtonElement | null>>({ write: null, speak: null, photo: null });
  const dictation = useDictation(locale, (heard) => setText(`${base.current}${base.current && heard ? " " : ""}${heard}`.slice(0, 600)));
  const short = text.trim().length < MIN_CHARS;

  const tabs: { id: Tab; label: string; icon: typeof Pencil }[] = [
    { id: "write", label: t("tabWrite"), icon: Pencil },
    ...(dictation.supported ? [{ id: "speak" as const, label: t("tabSpeak"), icon: Mic }] : []),
    { id: "photo", label: t("tabPhoto"), icon: Camera },
  ];
  const index = Math.max(0, tabs.findIndex((x) => x.id === tab));

  // The bar grows with the text (up to about five lines, then scrolls).
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_ROWS_PX)}px`;
  }, [text, tab]);

  const choose = (next: Tab) => {
    if (dictation.listening && next !== "speak") dictation.stop();
    setTab(next);
  };
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    choose(next.id);
    tabButtons.current[next.id]?.focus();
  };

  const toggleMic = () => {
    if (dictation.listening) return dictation.stop();
    base.current = text.trim();
    dictation.start();
  };

  const submit = () => {
    if (dictation.listening) dictation.stop();
    if (short || pending) {
      setTouched(true);
      field.current?.focus();
      return;
    }
    setPending(true);
    onSubmit(text.trim());
  };

  const suggestions = [t("launcherSuggest1"), t("launcherSuggest2"), t("launcherSuggest3")];
  const showBar = tab !== "photo";

  // Back from the photo tab: the field again.
  useEffect(() => {
    if (tab === "write") field.current?.focus({ preventScroll: true });
  }, [tab]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <span aria-hidden className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-blue-deep/25 sm:hidden" />
      <button type="button" onClick={onClose} aria-label={t("launcherClose")} className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-surface/90 text-ink shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-deep">
        <X size={20} strokeWidth={1.5} aria-hidden />
      </button>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4 pt-3 sm:px-7 sm:pt-6">
        <div className="relative mx-auto w-full max-w-[24rem]">
        <div className="relative w-full overflow-hidden rounded-t-[999px] border border-blue-deep" style={{ aspectRatio: "16 / 9.5" }}>
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 640px) 384px, 90vw" className="object-cover" priority />
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink/75 via-ink/30 to-transparent" aria-hidden />
          <h2 id={titleId} className="absolute inset-x-0 bottom-0 px-6 pb-4 text-center font-serif text-[1.6rem] leading-tight text-chaux sm:text-[1.8rem]">
            {t("teaserTitle")}
          </h2>
        </div>
        <CreditInfo text={t("launcherPhotoBy", { credit: photo.credit })} />
        </div>

        <div role="tablist" aria-label={t("tabsLabel")} className="relative mx-auto mt-5 flex w-full max-w-[24rem] rounded-full bg-surface p-1 ring-1 ring-rule">
          <span
            aria-hidden
            data-testid="tab-indicator"
            data-index={index}
            className="launcher-tab-indicator pointer-events-none absolute inset-y-1 left-1 rounded-full bg-blue-deep"
            style={{ width: `calc((100% - 0.5rem) / ${tabs.length})`, transform: `translateX(${index * 100}%)` }}
          />
          {tabs.map(({ id, label, icon: Icon }, i) => (
            <button
              key={id}
              ref={(el) => {
                tabButtons.current[id] = el;
              }}
              type="button"
              role="tab"
              id={`launcher-tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`launcher-tabpanel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => choose(id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`relative z-10 flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-deep ${tab === id ? "text-chaux" : "text-ink hover:text-blue-deep"}`}
            >
              <Icon size={16} strokeWidth={1.5} aria-hidden />
              {label}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`launcher-tabpanel-${tab}`} aria-labelledby={`launcher-tab-${tab}`} className="mx-auto mt-5 w-full max-w-[24rem]">
          {tab === "write" ? (
            <>
              <ul aria-label={t("launcherSuggestLabel")} className="launcher-scroll -mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-1 sm:-mx-7 sm:px-7">
                {suggestions.map((s, i) => (
                  <li key={s} className="shrink-0 snap-start">
                    <button
                      type="button"
                      onClick={() => {
                        setText(s);
                        field.current?.focus();
                      }}
                      className="flex min-h-11 items-center gap-2.5 rounded-full bg-surface py-1 pl-1 pr-4 text-left text-sm text-ink ring-1 ring-rule transition-colors hover:ring-blue-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-deep"
                    >
                      {suggestionPhotos[i] ? <Image src={suggestionPhotos[i]} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-full object-cover" /> : null}
                      <span>{s}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-center text-sm text-muted">{t("launcherTrust", { count })}</p>
            </>
          ) : null}

          {tab === "speak" ? (
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                onClick={toggleMic}
                aria-pressed={dictation.listening}
                aria-label={dictation.listening ? t("dictating") : t("speakStart")}
                className={`launcher-bigmic relative flex h-24 w-24 items-center justify-center rounded-full bg-blue text-chaux shadow-[0_14px_28px_-14px_rgba(11,61,110,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-deep ${dictation.listening ? "launcher-mic-on" : ""}`}
              >
                {dictation.listening ? <Square size={26} strokeWidth={1.5} aria-hidden /> : <Mic size={34} strokeWidth={1.4} aria-hidden />}
              </button>
              <p className="mt-5 text-sm text-ink">{dictation.listening ? t("dictating") : t("speakIdle")}</p>
              <p className="mt-4 w-full text-left text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t("speakHeard")}</p>
              <p data-testid="speak-transcript" aria-live="polite" className={`mt-1 min-h-[3.5rem] w-full rounded-2xl bg-surface px-4 py-3 text-left font-serif text-lg leading-snug ring-1 ring-rule [overflow-wrap:anywhere] ${text ? "text-ink" : "text-muted"}`}>
                {text || t("speakEmpty")}
              </p>
            </div>
          ) : null}

          {tab === "photo" ? <LauncherPhotoSearch locale={locale} onGo={onGo} /> : null}
        </div>
      </div>

      {showBar ? (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="shrink-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 sm:px-6 sm:pb-5"
        >
          <div className="mx-auto w-full max-w-[24rem]">
            <label htmlFor="launcher-wish" className="sr-only">
              {t("wishLabel")}
            </label>
            <div className="flex items-end gap-1 rounded-[1.7rem] bg-surface py-1.5 pl-3 pr-1.5 shadow-[0_10px_26px_-16px_rgba(11,61,110,0.55)] focus-within:shadow-[0_0_0_2px_#0F5BA7]">
              <textarea
                id="launcher-wish"
                ref={field}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    submit();
                  }
                }}
                maxLength={600}
                rows={1}
                placeholder={t("launcherPlaceholder")}
                aria-describedby="launcher-hint"
                className="min-h-11 flex-1 resize-none self-center bg-transparent py-2.5 text-base leading-6 text-ink outline-none placeholder:text-muted"
              />
              {dictation.supported ? (
                <button
                  type="button"
                  onClick={toggleMic}
                  aria-pressed={dictation.listening}
                  aria-label={dictation.listening ? t("dictating") : t("dictateLabel")}
                  title={dictation.listening ? t("dictating") : t("dictate")}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-deep ${dictation.listening ? "bg-blue-deep/10 text-blue" : "text-blue-deep hover:bg-blue-deep/5"}`}
                >
                  {dictation.listening ? <Square size={18} strokeWidth={1.5} aria-hidden /> : <Mic size={20} strokeWidth={1.5} aria-hidden />}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => choose("photo")}
                aria-label={t("attachPhoto")}
                title={t("attachPhoto")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-blue-deep transition-colors hover:bg-blue-deep/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-deep"
              >
                <Camera size={20} strokeWidth={1.5} aria-hidden />
              </button>
              <button
                type="submit"
                aria-label={t("submit")}
                aria-disabled={short || pending}
                aria-describedby="launcher-hint"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue text-chaux transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-deep ${short && !pending ? "opacity-60" : ""}`}
              >
                {pending ? <Dots className="text-chaux" /> : <ArrowUp size={20} strokeWidth={1.75} aria-hidden />}
              </button>
            </div>
            <p id="launcher-hint" className={`mt-2 min-h-5 px-3 text-sm ${touched && short ? "text-blue-deep" : "text-muted"}`} aria-live="polite">
              {pending ? t("composing") : short ? t("launcherShort") : ""}
            </p>
          </div>
        </form>
      ) : null}
    </div>
  );
}
