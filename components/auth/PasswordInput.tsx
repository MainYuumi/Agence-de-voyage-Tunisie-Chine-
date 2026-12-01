"use client";

import { useState, type ComponentPropsWithRef } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";

/**
 * Password field with an eye button to show or hide what is typed. Takes the
 * input's own props (react-hook-form's register(), and the id / aria-* that
 * FormField passes down), so it drops in where an <input> would go.
 */
export function PasswordInput({ className = "", ...props }: Omit<ComponentPropsWithRef<"input">, "type">) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`field-soft pr-12 ${className}`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t("hidePassword") : t("showPassword")}
        aria-pressed={visible}
        aria-controls={props.id}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-blue"
      >
        {visible ? <EyeOff size={18} strokeWidth={1.5} aria-hidden /> : <Eye size={18} strokeWidth={1.5} aria-hidden />}
      </button>
    </div>
  );
}

/** 0 (empty or too weak) to 4: length, mixed case, digits, symbols. */
export function passwordScore(pw: string): 0 | 1 | 2 | 3 | 4 {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) s++;
  if (pw.length < 8) s = Math.min(s, 1);
  return s as 0 | 1 | 2 | 3 | 4;
}

const BAR = ["", "bg-danger", "bg-ceramic", "bg-blue", "bg-ok"];

/** Four bars and a word; read out politely as it changes. */
export function PasswordStrength({ password, id }: { password: string; id: string }) {
  const t = useTranslations("auth");
  const score = passwordScore(password);
  return (
    <div id={id} className="mt-2.5">
      <div aria-hidden className="flex gap-1.5">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={`h-1 flex-1 ${n <= score ? BAR[score] : "bg-[#e6ddd0]"}`} />
        ))}
      </div>
      {/* Space kept while empty, so the form does not jump on the first key. */}
      <p aria-live="polite" className="mt-1.5 min-h-[1.25rem] text-xs text-muted">
        {password && t.rich("strengthLine", { level: t(`strength${score}`), b: (chunks) => <span className="font-semibold text-ink">{chunks}</span> })}
      </p>
    </div>
  );
}
