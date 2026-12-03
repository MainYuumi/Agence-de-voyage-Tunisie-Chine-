"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import type { FieldErrors, FieldValues, Path, UseFormRegister } from "react-hook-form";
import { PHOTO_KEYS, PHOTOS, resolvePhoto } from "@/lib/images";

/** Read a nested error message ("days.0.titleFr") from react-hook-form errors. */
export function errorAt(errors: FieldErrors, path: string): string | undefined {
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

const LANGS = [
  { suffix: "Zh", label: "中文", lang: "zh-Hans" },
  { suffix: "Fr", label: "FR", lang: "fr" },
  { suffix: "En", label: "EN", lang: "en" },
] as const;

/** The three language variants of one field, side by side. */
export function TrFields<T extends FieldValues>({
  base,
  label,
  register,
  errors,
  textarea = false,
  rows = 4,
  hint,
}: {
  base: string;
  label: string;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  textarea?: boolean;
  rows?: number;
  hint?: string;
}) {
  return (
    <fieldset>
      <legend className="field-label">{label}</legend>
      <div className="grid gap-3 lg:grid-cols-3">
        {LANGS.map((l) => {
          const name = `${base}${l.suffix}` as Path<T>;
          const id = name.replace(/\./g, "-");
          const error = errorAt(errors, name);
          return (
            <div key={l.suffix}>
              <label htmlFor={id} className="mb-1 block text-[0.7rem] text-muted">
                {l.label}
              </label>
              {textarea ? (
                <textarea id={id} lang={l.lang} rows={rows} className="field min-h-0" aria-invalid={error ? true : undefined} {...register(name)} />
              ) : (
                <input id={id} lang={l.lang} className="field" aria-invalid={error ? true : undefined} {...register(name)} />
              )}
              {error ? <p className="field-error">{error}</p> : null}
            </div>
          );
        })}
      </div>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </fieldset>
  );
}

/** Text input accepting a photo-library key or an Unsplash URL, with a preview. */
export function ImageRefInput<T extends FieldValues>({
  name,
  label,
  register,
  errors,
  value,
}: {
  name: Path<T>;
  label: string;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  value: string | undefined;
}) {
  const id = name.replace(/\./g, "-");
  const photo = value ? resolvePhoto(value) : null;
  const src = photo?.src ?? (value?.startsWith("https://images.unsplash.com/") ? value : null);
  const error = errorAt(errors, name);
  return (
    <div className="grid grid-cols-[5rem_1fr] items-start gap-4">
      <div className="relative aspect-square overflow-hidden border border-rule bg-rule/30">
        {src ? <Image src={src} alt="" fill sizes="80px" className="object-cover" /> : null}
      </div>
      <AdminField id={id} label={label} error={error} hint="Clé de la photothèque (liste), photo du site (/photos/….webp) ou URL images.unsplash.com">
        <input id={id} list="photo-keys" className="field" autoComplete="off" aria-invalid={error ? true : undefined} {...register(name)} />
      </AdminField>
    </div>
  );
}

/** Datalist shared by every ImageRefInput on the page. */
export function PhotoKeysDatalist() {
  return (
    <datalist id="photo-keys">
      {PHOTO_KEYS.map((k) => (
        <option key={k} value={k}>
          {PHOTOS[k].place.fr} · {PHOTOS[k].credit}
        </option>
      ))}
    </datalist>
  );
}
