"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowRight, Mic, Square } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useDictation } from "./useDictation";

export type Postcard = { key: "example1" | "example2" | "example3"; src: string };

/**
 * The top of /composer, written as a letter: a full-width writing area (900 px at most) on ruled paper, a large serif
 * hand, the opening "I dream of…", the microphone inside the field. The main button is always live (an empty letter
 * gets a gentle message, never a greyed-out button). The ideas below are postcards: a small photo and a sentence.
 */
export function Letter({
  text,
  onText,
  onCompose,
  pending,
  error,
  postcards,
}: {
  text: string;
  onText: (value: string) => void;
  onCompose: (text: string) => void;
  pending: boolean;
  error: string | null;
  postcards: Postcard[];
}) {
  const t = useTranslations("composer");
  const locale = useLocale();
  const area = useRef<HTMLTextAreaElement>(null);
  const base = useRef("");
  const [hint, setHint] = useState(false);
  const dictation = useDictation(locale, (heard) => onText(`${base.current}${base.current && heard ? " " : ""}${heard}`.slice(0, 600)));
  const toggle = () => {
    if (dictation.listening) return dictation.stop();
    base.current = text.trim();
    dictation.start();
  };
  const message = error ?? (hint ? t("errorInvalid") : null);

  return (
    <div className="mx-auto max-w-[900px]">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (dictation.listening) dictation.stop();
          if (text.trim().length < 4) {
            setHint(true);
            area.current?.focus();
            return;
          }
          setHint(false);
          onCompose(text);
        }}
        className="border border-blue-deep/70 bg-surface px-5 pb-6 pt-6 shadow-[0_18px_40px_-28px_rgba(11,61,110,0.45)] sm:px-10 sm:pt-8"
      >
        <label htmlFor="wish" className="sr-only">
          {t("wishLabel")}
        </label>
        <p aria-hidden className="font-serif text-3xl leading-none text-blue-deep sm:text-4xl">
          {t("letterOpening")}
        </p>
        <div className="relative mt-3">
          <textarea
            id="wish"
            ref={area}
            value={text}
            onChange={(e) => {
              onText(e.target.value);
              if (hint) setHint(false);
            }}
            maxLength={600}
            rows={4}
            placeholder={t("wishPlaceholder")}
            className="letter-lines block min-h-[9.5rem] w-full resize-none border-0 bg-transparent p-0 pr-14 font-serif text-[1.45rem] leading-[2.4rem] text-ink outline-none placeholder:text-muted/70 focus-visible:outline-none sm:min-h-[12rem] sm:text-[1.9rem] sm:leading-[3rem]"
            aria-describedby={message ? "wish-error" : undefined}
            aria-invalid={message ? true : undefined}
          />
          {dictation.supported ? (
            <button
              type="button"
              onClick={toggle}
              aria-pressed={dictation.listening}
              aria-label={dictation.listening ? t("dictating") : t("dictateLabel")}
              title={dictation.listening ? t("dictating") : t("dictate")}
              className={`absolute bottom-1 right-0 flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                dictation.listening ? "border-blue-deep bg-blue-deep text-chaux" : "border-blue-deep/50 bg-surface text-blue-deep hover:border-blue-deep"
              }`}
            >
              {dictation.listening ? <Square size={16} strokeWidth={1.5} aria-hidden /> : <Mic size={20} strokeWidth={1.5} aria-hidden />}
            </button>
          ) : null}
        </div>
        <p className="sr-only" aria-live="polite">
          {dictation.listening ? t("dictating") : ""}
        </p>
        {message ? (
          <p id="wish-error" role="alert" className="field-error">
            {message}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" className="btn btn-primary" aria-busy={pending}>
            {pending ? t("composing") : t("submit")}
            <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
          </button>
          {dictation.listening ? <span className="caption">{t("dictating")}</span> : null}
        </div>
      </form>

      <p className="caption mt-10">{t("examples")}</p>
      <ul className="mt-4 grid gap-6 sm:grid-cols-3">
        {postcards.map((card, i) => (
          <li key={card.key}>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                onText(t(card.key));
                setHint(false);
                onCompose(t(card.key));
              }}
              className={`group block w-full border border-rule bg-surface p-2 pb-4 text-left shadow-[0_10px_24px_-18px_rgba(11,61,110,0.5)] transition-transform duration-500 hover:rotate-0 focus-visible:rotate-0 disabled:opacity-60 motion-reduce:transition-none ${i === 0 ? "sm:-rotate-1" : i === 1 ? "sm:rotate-[0.8deg]" : "sm:-rotate-[0.6deg]"}`}
            >
              <span className="relative block aspect-[4/3] overflow-hidden bg-rule/40">
                <Image src={card.src} alt="" fill sizes="(min-width: 640px) 280px, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none" />
              </span>
              <span className="mt-3 block px-2 font-serif text-xl leading-snug text-ink">{t(card.key)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
