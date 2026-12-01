import Image from "next/image";
import type { ReactNode } from "react";
import { creditLine, resolvePhoto, type PhotoKey } from "@/lib/images";
import { pick } from "@/lib/localized";

type Heading = { title: string; lead: string; children: ReactNode };

/** Title, discreet subtitle, then the form: a column of 420 px at most. */
function FormColumn({ title, lead, children }: Heading) {
  return (
    <div className="w-full max-w-[420px]">
      <h1 className="font-serif text-[2.25rem] leading-[1.1] text-ink md:text-[2.5rem]">{title}</h1>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{lead}</p>
      <div className="mt-9">{children}</div>
    </div>
  );
}

/**
 * Sign-in and sign-up: the screen split in two under the navbar. On the left a
 * full-bleed photograph (its own, used nowhere else on the site) with a dark
 * veil at the bottom, a short line from the agency and the credit; on the right
 * a plain cream panel (no ironwork pattern) with the form centred vertically.
 * On a phone the photo becomes a 30vh band above the form.
 */
export function AuthShell({ locale, photo, quote, ...heading }: Heading & { locale: string; photo: PhotoKey; quote: string }) {
  const p = resolvePhoto(photo);
  return (
    <div className="grid min-h-[calc(100svh-4rem)] grid-rows-[auto_1fr] md:min-h-[calc(100svh-5rem)] md:grid-cols-2 md:grid-rows-1 md:items-stretch">
      <figure className="relative h-[30vh] min-h-[200px] overflow-hidden bg-blue-deep md:sticky md:top-20 md:h-[calc(100svh-5rem)] md:min-h-0 md:self-start">
        {p ? <Image src={p.src} alt={pick(p.alt, locale)} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" /> : null}
        {/* Dark veil at the bottom, so the white text keeps its contrast whatever the photo. */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <figcaption className="absolute inset-x-0 bottom-0 px-5 pb-4 md:px-12 md:pb-10 lg:px-16 lg:pb-14">
          <p className="max-w-md font-serif text-xl leading-tight text-white md:text-[2.4rem] lg:text-[2.75rem]">{quote}</p>
          {p ? (
            <p className="mt-2 text-[0.7rem] text-white/85 md:mt-5">
              {pick(p.place, locale)} · © {creditLine(p.credit)}
            </p>
          ) : null}
        </figcaption>
      </figure>
      <div className="flex items-center justify-center bg-peche px-5 py-12 md:px-10 md:py-16">
        <FormColumn {...heading} />
      </div>
    </div>
  );
}

/** Forgot / new password: the same form column, centred on the plain cream panel, without a photo. */
export function AuthPanel(heading: Heading) {
  return (
    <div className="flex min-h-[calc(100svh-4rem)] items-center justify-center bg-peche px-5 py-14 md:min-h-[calc(100svh-5rem)] md:py-20">
      <FormColumn {...heading} />
    </div>
  );
}
