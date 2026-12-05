"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight, Mic, Square } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useDictation } from "./useDictation";

/**
 * The single field "Describe the trip you dream of" with voice dictation. The sentence is handed to `onSubmit`;
 * what happens next (call to the AI, move to the composer page) is the caller's business.
 */
export function WishBox({
  onSubmit,
  pending = false,
  error,
  initial = "",
  inputId,
}: {
  onSubmit: (text: string) => void;
  pending?: boolean;
  error?: string | null;
  initial?: string;
  inputId?: string;
}) {
  const t = useTranslations("composer");
  const locale = useLocale();
  const [text, setText] = useState(initial);
  const generated = useId();
  const id = inputId ?? generated;
  const base = useRef("");
  const dictation = useDictation(locale, (heard) => setText(`${base.current}${base.current && heard ? " " : ""}${heard}`.slice(0, 600)));

  const toggle = () => {
    if (dictation.listening) return dictation.stop();
    base.current = text.trim();
    dictation.start();
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (dictation.listening) dictation.stop();
        onSubmit(text);
      }}
    >
      <label htmlFor={id} className="field-label">
        {t("wishLabel")}
      </label>
      <div className="relative">
        <textarea
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={600}
          rows={3}
          placeholder={t("wishPlaceholder")}
          className="field resize-none pr-14"
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={error ? true : undefined}
        />
        {dictation.supported ? (
          <button
            type="button"
            onClick={toggle}
            aria-pressed={dictation.listening}
            aria-label={dictation.listening ? t("dictating") : t("dictateLabel")}
            title={dictation.listening ? t("dictating") : t("dictate")}
            className={`absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
              dictation.listening ? "border-blue-deep bg-blue-deep text-chaux" : "border-rule bg-surface text-blue-deep hover:border-blue"
            }`}
          >
            {dictation.listening ? <Square size={16} strokeWidth={1.5} aria-hidden /> : <Mic size={18} strokeWidth={1.5} aria-hidden />}
          </button>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {dictation.listening ? t("dictating") : ""}
      </p>
      {error ? (
        <p id={`${id}-error`} role="alert" className="field-error">
          {error}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={pending || text.trim().length < 4}>
          {pending ? t("composing") : t("submit")}
          <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
        </button>
        {dictation.listening ? <span className="caption">{t("dictating")}</span> : null}
      </div>
    </form>
  );
}
