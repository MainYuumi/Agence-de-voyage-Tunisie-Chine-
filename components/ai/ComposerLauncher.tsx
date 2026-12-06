"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { hasBottomBar, launcherVisible } from "@/lib/composer-launcher";
import { WishBox } from "./WishBox";
import { HANDOFF_KEY } from "./handoff";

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

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Floating button on public pages (bottom right) that opens the composer's field in a side panel (full screen on phones).
 * The sentence is handed to /composer (sessionStorage, as on the old home section): the AI, Turnstile and the hourly limit stay there.
 */
export function ComposerLauncher() {
  const t = useTranslations("composer");
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
  }, []);

  // Navigating elsewhere closes the panel.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>("textarea");
    first?.focus();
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

  if (!launcherVisible(pathname)) return null;
  const raised = hasBottomBar(pathname);

  return (
    <>
      <button
        ref={button}
        type="button"
        data-testid="composer-launcher"
        data-no-transition
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`composer-launcher fixed right-4 z-30 flex h-14 items-center justify-center gap-3 rounded-full bg-blue-deep text-chaux shadow-lg outline-offset-4 transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-deep max-sm:w-14 sm:right-6 sm:px-6 ${
          raised ? "bottom-24 lg:bottom-6" : "bottom-4 sm:bottom-6"
        }`}
      >
        <Flower />
        <span className="hidden text-sm font-semibold tracking-wide sm:inline">{t("submit")}</span>
        <span className="sr-only sm:hidden">{t("submit")}</span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-ink/50" onClick={close} aria-hidden data-testid="launcher-backdrop" />
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="launcher-title"
            className="composer-panel absolute inset-y-0 right-0 flex w-full flex-col overflow-y-auto border-l border-blue-deep bg-scarf-jaune p-6 shadow-2xl sm:max-w-[440px] sm:p-8"
          >
            <button type="button" onClick={close} aria-label={t("launcherClose")} className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center text-ink">
              <X size={22} strokeWidth={1.5} aria-hidden />
            </button>
            <p className="eyebrow mt-8">{t("teaserEyebrow")}</p>
            <h2 id="launcher-title" className="display-md mt-4">
              {t("teaserTitle")}
            </h2>
            <p className="lead mt-4">{t("teaserLead")}</p>
            <div className="mt-8">
              <WishBox
                inputId="launcher-wish"
                pending={pending}
                onSubmit={(text) => {
                  setPending(true);
                  sessionStorage.setItem(HANDOFF_KEY, text);
                  router.push("/composer");
                }}
              />
            </div>
            <p className="mt-auto pt-8 text-sm">
              <Link href="/recherche-photo" className="link-line">
                {t("photoLink")}
              </Link>
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
