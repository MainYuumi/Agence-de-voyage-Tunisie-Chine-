"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { hasBottomBar, launcherVisible } from "@/lib/composer-launcher";
import { HANDOFF_KEY } from "./handoff";
import { LauncherPanel, type LauncherPhoto } from "./LauncherPanel";

export type { LauncherPhoto };

const CARD_CLOSED = "composer-launcher:card-closed";
const CARD_SHOWN = "composer-launcher:card-shown";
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
export function ComposerLauncher({ photo, count, suggestionPhotos }: { photo: LauncherPhoto; count: number; suggestionPhotos: string[] }) {
  const t = useTranslations("composer");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [card, setCard] = useState(false);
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
          <div className="absolute inset-0 bg-ink/35 backdrop-blur-sm" onClick={close} aria-hidden data-testid="launcher-backdrop" />
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-testid="launcher-panel"
            className="launcher-panel absolute inset-x-0 bottom-0 h-[92dvh] overflow-hidden rounded-t-[28px] bg-peche shadow-[0_-18px_60px_-24px_rgba(11,61,110,0.5)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(760px,calc(100dvh-3rem))] sm:w-[460px] sm:rounded-[28px] sm:shadow-[0_30px_80px_-30px_rgba(11,61,110,0.55)]"
          >
            <LauncherPanel
              photo={photo}
              suggestionPhotos={suggestionPhotos}
              count={count}
              locale={locale}
              titleId={titleId}
              onClose={close}
              onSubmit={(text) => {
                sessionStorage.setItem(HANDOFF_KEY, text);
                router.push("/composer");
              }}
              onGo={go}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
