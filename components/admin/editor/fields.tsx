"use client";

import type { ReactNode } from "react";
import { useFormContext } from "react-hook-form";
import { EDITOR_LANGS } from "@/lib/lang-status";
import { LangPanel } from "./lang";
import { RichTextEditor } from "./RichTextEditor";

/** Read a nested error message ("days.0.titleFr") from react-hook-form errors. */
export function errorAt(errors: unknown, path: string): string | undefined {
  let node: unknown = errors;
  for (const part of path.split(".")) {
    if (node && typeof node === "object" && part in node) node = (node as Record<string, unknown>)[part];
    else return undefined;
  }
  const msg = (node as { message?: unknown } | undefined)?.message;
  return typeof msg === "string" ? msg : undefined;
}

export function AdminField({
  id,
  label,
  error,
  hint,
  children,
  className = "",
}: {
  id: string;
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {error ? (
        <p className="field-error" role="alert" id={`${id}-error`}>
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/** A plain registered input, labelled, with its error. */
export function TextField({ name, label, hint, type = "text", step, min, number = false, className }: {
  name: string;
  label: ReactNode;
  hint?: ReactNode;
  type?: string;
  step?: string;
  min?: number;
  number?: boolean;
  className?: string;
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext();
  const id = name.replace(/\./g, "-");
  const error = errorAt(errors, name);
  return (
    <AdminField id={id} label={label} error={error} hint={hint} className={className}>
      <input id={id} type={type} step={step} min={min} className="field" aria-invalid={error ? true : undefined} {...register(name, number ? { valueAsNumber: true } : undefined)} />
    </AdminField>
  );
}

/**
 * One translatable field: the three language variants share the page, one
 * visible at a time (see LangTabs), at full width.
 */
export function TrFields({
  base,
  label,
  textarea = false,
  rich = false,
  rows = 4,
  hint,
}: {
  base: string;
  label: string;
  textarea?: boolean;
  /** Toolbar (titles, bold, italic, lists, links) and preview. */
  rich?: boolean;
  rows?: number;
  hint?: string;
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext();
  return (
    <div>
      {EDITOR_LANGS.map((l) => {
        const name = `${base}${l.suffix}`;
        const id = name.replace(/\./g, "-");
        const error = errorAt(errors, name);
        return (
          <LangPanel key={l.suffix} suffix={l.suffix}>
            <label htmlFor={id} className="field-label">
              {label} <span lang={l.lang} className="text-muted">({l.label})</span>
            </label>
            {rich ? (
              <RichTextEditor id={id} name={name} lang={l.lang} rows={rows} invalid={Boolean(error)} />
            ) : textarea ? (
              <textarea id={id} lang={l.lang} rows={rows} className="field min-h-0 w-full" aria-invalid={error ? true : undefined} {...register(name)} />
            ) : (
              <input id={id} lang={l.lang} className="field" aria-invalid={error ? true : undefined} {...register(name)} />
            )}
            {error ? (
              <p className="field-error" role="alert">
                {error}
              </p>
            ) : hint ? (
              <p className="mt-1 text-xs text-muted">{hint}</p>
            ) : null}
          </LangPanel>
        );
      })}
    </div>
  );
}
