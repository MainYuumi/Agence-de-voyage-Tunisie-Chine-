"use client";

import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { useTranslations } from "next-intl";

type Props = {
  id: string;
  label: ReactNode;
  /** A key of the `validation` namespace, as produced by the zod schemas. */
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
  children: ReactElement<Record<string, unknown>>;
};

/** Label + control + hint/error, wired with aria-invalid and aria-describedby. */
export function FormField({ id, label, error, hint, optional, className = "", children }: Props) {
  const t = useTranslations("validation");
  const c = useTranslations("common");
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const message = error ? (t.has(error as never) ? t(error as never) : error) : null;

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })
    : children;

  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {optional ? <span className="ml-2 normal-case tracking-normal text-muted/80">({c("optional")})</span> : null}
      </label>
      {control}
      {message ? (
        <p id={`${id}-error`} className="field-error" role="alert">
          {message}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
