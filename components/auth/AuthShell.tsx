import { useId, type ReactNode } from "react";
import { TileBand } from "@/components/sbs/TileBand";

type Heading = { title: string; lead: string; children: ReactNode };

/** The favicon jasmine (app/icon.svg) drawn inline: five white petals, blue outline, pale yellow heart. */
function JasmineMark() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden focusable="false" className="mx-auto block">
      <defs>
        <path id={`p-${id}`} d="M0 0C10 -8 8.4 -22.5 0 -28C-8.4 -22.5 -10 -8 0 0Z" />
        <g id={`f-${id}`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <use key={a} href={`#p-${id}`} transform={`rotate(${a})`} />
          ))}
        </g>
      </defs>
      <g transform="translate(32 33.5) rotate(-8)">
        <use href={`#f-${id}`} fill="#0F5BA7" stroke="#0F5BA7" strokeWidth="5" strokeLinejoin="round" />
        <use href={`#f-${id}`} fill="#FFFFFF" />
        <circle r="5.2" fill="#F3E6A6" stroke="#0F5BA7" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

/**
 * Sign-in, sign-up, forgot and new password: one centred card on the site's
 * cream ground, with the wrought-iron arabesque at very low opacity. The card
 * is white, its top cut as a Sidi Bou Saïd door arch, a 1 px deep-blue outline
 * and a very soft shadow; a thin ceramic band sits underneath.
 */
export function AuthShell({ title, lead, children }: Heading) {
  return (
    <div className="relative isolate flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden bg-peche px-4 py-12 md:min-h-[calc(100svh-5rem)] md:py-16">
      {/* Arabesque at 60 % of its usual 8 %: about 5 %. */}
      <div aria-hidden className="auth-arabesque absolute inset-0 -z-10" />
      <div className="w-full max-w-[440px]">
        <div className="auth-card px-6 pb-9 pt-14 sm:px-10 sm:pb-11 sm:pt-16">
          <JasmineMark />
          <h1 className="mt-5 text-center font-serif text-[2.25rem] leading-[1.1] text-ink">{title}</h1>
          <p className="mt-2 text-center text-[0.95rem] text-muted">{lead}</p>
          <div className="mt-8">{children}</div>
        </div>
        <TileBand height={12} className="mx-auto mt-6 w-4/5 opacity-70" />
      </div>
    </div>
  );
}
