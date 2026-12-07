"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Camera, Mic, Square, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { hasBottomBar, launcherVisible } from "@/lib/composer-launcher";
import { useDictation } from "./useDictation";
import { HANDOFF_KEY } from "./handoff";
import { LauncherPhotoSearch } from "./LauncherPhotoSearch";

export type LauncherPhoto = { src: string; alt: string; credit: string };

const CARD_CLOSED = "composer-launcher:card-closed";
const CARD_SHOWN = "composer-launcher:card-shown";
const MIN_CHARS = 4;
const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/** Five-petal jasmine, as in the logo (white petals, blue edge, pale heart). */
function Flower({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="12" cy="6.2" rx="3.1" ry="4.6" fill="#FFFFFF" stroke="#B9C8D8" strokeWidth="0.6" transform={`rotate(${a} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="2.4" fill="#F3E6A6" />
    </svg>
  );
}

/** What is written on the door: the flower, the name in serif, the tagline under it. Drawn twice, once per leaf. */
function DoorFace({ name, tagline }: { name: string; tagline: string }) {
  return (
    <span className="launcher-face" aria-hidden>
      <span className="launcher-studs" />
      <span className="launcher-text">
        <Flower size={24} />
        <span className="launcher-name">{name}</span>
        <span className="launcher-tagline">{tagline}</span>
      </span>
    </span>
  );
}

/**
 * Floating arch (the blue door of the intro) on public pages. It opens a panel: a photo, the field, three ideas, the microphone
 * and the photo search. The sentence is handed to /composer (sessionStorage): the AI, Turnstile and the hourly limit stay there.
 */
export function ComposerLauncher({ photo, count }: { photo: LauncherPhoto; count: number }) {
  const t = useTranslations("composer");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [card, setCard] = useState(false);
  // "text": the field and ideas; "photo": the photo search step, in the same panel.
  const [step, setStep] = useState<"text" | "photo">("text");
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
  }, []);
  const dismissCard = useCallback(() => {
    setCard(false);
    try {
      localStorage.setItem(CARD_CLOSED, "1");
    } catch {}
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) setStep("text");
  }, [open]);

  // Opens a circuit, or the catalogue narrowed to a place. Already on the catalogue the page stays mounted: its filters
  // read the address again on "popstate" (TourCatalogue), so the address is set by hand and the panel closes.
  const go = useCallback(
    (href: string) => {
      if (href.startsWith("/circuits?") && pathname === "/circuits") {
        window.history.pushState(null, "", `${window.location.pathname}?${href.split("?")[1]}`);
        window.dispatchEvent(new PopStateEvent("popstate"));
        setOpen(false);
        return;
      }
      router.push(href);
    },
    [pathname, router],
  );

  // The invitation card: once per visit, 6 s after arrival, never again once closed.
  const visible = launcherVisible(pathname);
  useEffect(() => {
    if (!visible) return;
    let skip = false;
    try {
      skip = localStorage.getItem(CARD_CLOSED) === "1" || sessionStorage.getItem(CARD_SHOWN) === "1";
    } catch {}
    if (skip) return;
    const id = window.setTimeout(() => {
      try {
        sessionStorage.setItem(CARD_SHOWN, "1");
      } catch {}
      setCard(true);
    }, 6000);
    return () => window.clearTimeout(id);
  }, [visible]);

  useEffect(() => {
    if (!open) return;
    setCard(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("textarea")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const a = items[0];
      const z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // Tour page: the booking form must never be covered. Compact arch; at 1024 px and above it moves to the left corner
  // (the form is a sticky column on the right), below it steps aside while the form is on screen.
  const tourPage = hasBottomBar(pathname);
  const [overForm, setOverForm] = useState(false);
  useEffect(() => {
    setOverForm(false);
    if (!tourPage) return;
    const form = document.getElementById("reserver");
    if (!form) return;
    const narrow = window.matchMedia("(max-width: 1023.98px)");
    let inView = false;
    const update = () => setOverForm(inView && narrow.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(form);
    narrow.addEventListener("change", update);
    return () => {
      observer.disconnect();
      narrow.removeEventListener("change", update);
    };
  }, [tourPage, pathname]);

  if (!visible) return null;
  const name = t("launcherName");
  const tagline = t("launcherTagline");

  return (
    <>
      <div
        data-testid="launcher-slot"
        className={`fixed z-30 flex items-end gap-3 ${
          tourPage ? `bottom-24 right-3 sm:right-6 lg:bottom-6 lg:left-3 lg:right-auto lg:flex-row-reverse ${overForm && !open ? "invisible" : ""}` : "bottom-4 right-3 sm:bottom-6 sm:right-6"
        }`}
      >
        {card && !open ? (
          <div data-testid="launcher-card" className="launcher-card relative mb-2 max-w-[13.5rem] border border-blue-deep bg-surface py-3 pl-4 pr-10 shadow-lg sm:max-w-[17rem]">
            <p className="font-serif text-lg leading-snug text-ink">{t("launcherCardText")}</p>
            <button type="button" onClick={dismissCard} aria-label={t("launcherCardClose")} className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-muted hover:text-ink">
              <X size={16} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        ) : null}
        <button
          ref={button}
          type="button"
          data-testid="composer-launcher"
          data-no-transition
          data-compact={tourPage ? "" : undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`${name}. ${tagline}`}
          onClick={() => setOpen(true)}
          className="launcher"
        >
          <span className="launcher-glow" aria-hidden />
          <span className="launcher-leaf launcher-leaf-l">
            <DoorFace name={name} tagline={tagline} />
          </span>
          <span className="launcher-leaf launcher-leaf-r">
            <DoorFace name={name} tagline={tagline} />
          </span>
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-ink/50" onClick={close} aria-hidden data-testid="launcher-backdrop" />
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={step === "text" ? titleId : undefined}
            aria-label={step === "photo" ? t("psTitle") : undefined}
            className="launcher-panel absolute inset-x-0 bottom-0 flex h-[92dvh] flex-col overflow-hidden rounded-t-[2rem] border border-blue-deep bg-peche shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:h-auto sm:w-[480px] sm:rounded-none sm:border-y-0 sm:border-r-0"
          >
            <div className="launcher-dots flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-5 sm:px-8 sm:pt-8">
              {step === "photo" ? (
                <LauncherPhotoSearch
                  locale={locale}
                  onBack={() => {
                    setStep("text");
                    window.setTimeout(() => panel.current?.querySelector<HTMLElement>("textarea")?.focus(), 0);
                  }}
                  onGo={go}
                />
              ) : (
                <>
                <div className="relative mx-auto w-full max-w-[26rem] overflow-hidden rounded-t-[999px] border border-blue-deep" style={{ aspectRatio: "16 / 10" }}>
                  <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 640px) 416px, 90vw" className="object-cover" priority />
                  <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent" aria-hidden />
                  <h2 id={titleId} className="absolute inset-x-0 bottom-0 px-7 pb-5 text-center font-serif text-[1.65rem] leading-tight text-chaux sm:text-[1.9rem]">
                    {t("teaserTitle")}
                  </h2>
                </div>
                <p className="mx-auto mt-2 max-w-[26rem] text-center text-xs text-muted">{t("launcherPhotoBy", { credit: photo.credit })}</p>

                <LauncherForm
                  locale={locale}
                  onSubmit={(text) => {
                    sessionStorage.setItem(HANDOFF_KEY, text);
                    router.push("/composer");
                  }}
                />

                <p className="mt-5 text-center text-sm text-muted">{t("launcherTrust", { count })}</p>

                <button
                  type="button"
                  data-testid="launcher-photo-card"
                  onClick={() => setStep("photo")}
                  className="mt-6 flex w-full items-center gap-4 border border-rule bg-surface p-4 text-left transition-colors hover:border-blue-deep focus-visible:border-blue-deep"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-deep/10 text-blue-deep">
                    <Camera size={22} strokeWidth={1.4} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-xl leading-tight">{t("launcherPhotoTitle")}</span>
                    <span className="mt-1 block text-sm text-muted">{t("launcherPhotoText")}</span>
                  </span>
                  <ArrowRight size={18} strokeWidth={1.4} aria-hidden className="shrink-0 text-blue-deep" />
                </button>
                </>
              )}
            </div>

            <button type="button" onClick={close} aria-label={t("launcherClose")} className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-surface/90 text-ink shadow">
              <X size={20} strokeWidth={1.5} aria-hidden />
            </button>

            {/* The two leaves of the door open on the panel, once. */}
            <div className="launcher-doors" aria-hidden>
              <span className="launcher-door launcher-door-l" />
              <span className="launcher-door launcher-door-r" />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function LauncherForm({ locale, onSubmit }: { locale: string; onSubmit: (text: string) => void }) {
  const t = useTranslations("composer");
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const base = useRef("");
  const dictation = useDictation(locale, (heard) => setText(`${base.current}${base.current && heard ? " " : ""}${heard}`.slice(0, 600)));
  const short = text.trim().length < MIN_CHARS;

  const toggle = () => {
    if (dictation.listening) return dictation.stop();
    base.current = text.trim();
    dictation.start();
  };
  const suggestions = [t("launcherSuggest1"), t("launcherSuggest2"), t("launcherSuggest3")];

  return (
    <form
      noValidate
      className="mx-auto mt-6 max-w-[26rem]"
      onSubmit={(e) => {
        e.preventDefault();
        if (dictation.listening) dictation.stop();
        if (short) {
          setTouched(true);
          field.current?.focus();
          return;
        }
        setPending(true);
        onSubmit(text.trim());
      }}
    >
      <label htmlFor="launcher-wish" className="sr-only">
        {t("wishLabel")}
      </label>
      <div className="relative border border-blue-deep/40 bg-surface shadow-[0_8px_22px_-16px_rgba(11,61,110,0.5)]">
        <textarea
          id="launcher-wish"
          ref={field}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={600}
          rows={4}
          placeholder={t("wishPlaceholder")}
          aria-describedby="launcher-hint"
          className="letter-lines block w-full resize-none bg-transparent py-1 pl-5 pr-16 font-serif text-[20px] leading-[2.4rem] text-ink outline-none placeholder:text-muted/80 sm:leading-[3rem]"
        />
        {dictation.supported ? (
          <button
            type="button"
            onClick={toggle}
            aria-pressed={dictation.listening}
            aria-label={dictation.listening ? t("dictating") : t("dictateLabel")}
            title={dictation.listening ? t("dictating") : t("dictate")}
            className={`launcher-mic absolute bottom-3 right-3 flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
              dictation.listening ? "launcher-mic-on border-blue-deep bg-blue-deep text-chaux" : "border-blue-deep/40 bg-surface text-blue-deep hover:border-blue-deep"
            }`}
          >
            {dictation.listening ? <Square size={16} strokeWidth={1.5} aria-hidden /> : <Mic size={20} strokeWidth={1.5} aria-hidden />}
          </button>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {dictation.listening ? t("dictating") : ""}
      </p>

      <ul aria-label={t("launcherSuggestLabel")} className="mt-4 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => {
                setText(s);
                field.current?.focus();
              }}
              className="border border-blue-deep/30 bg-surface px-3 py-2 text-left text-sm text-blue-deep transition-colors hover:border-blue-deep hover:bg-blue-deep/5"
            >
              {s}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="submit"
          aria-disabled={short || pending}
          aria-describedby="launcher-hint"
          className={`btn btn-primary transition-opacity ${short ? "opacity-80" : ""}`}
        >
          {pending ? t("composing") : t("submit")}
          <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
        </button>
        <p id="launcher-hint" className={`text-sm ${touched && short ? "text-blue-deep" : "text-muted"}`} aria-live="polite">
          {short ? t("launcherShort") : ""}
        </p>
      </div>
    </form>
  );
}
