"use client";

import { useRef } from "react";

type Option = { value: string; label: string };
type Field = { name: string; label: string; options: Option[]; value: string };

/**
 * Plain GET form: the Apply button still works without JavaScript (the address then carries the
 * choice), and with JavaScript each change filters the list at once (see TourCatalogue).
 */
export function TourFilters({
  fields,
  labels,
  onChange,
}: {
  fields: Field[];
  labels: { apply: string; reset: string; filters: string };
  onChange: (values: Record<string, string>) => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  const update = () => {
    const form = formRef.current;
    if (!form) return;
    const values: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      if (typeof v === "string" && v) values[k] = v;
    });
    onChange(values);
  };

  const hasFilters = fields.some((f) => f.name !== "sort" && f.value);

  return (
    <form ref={formRef} method="get" aria-label={labels.filters} className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`filter-${f.name}`} className="field-label">
            {f.label}
          </label>
          <select id={`filter-${f.name}`} name={f.name} value={f.value} onChange={update} className="field">
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      <div className="flex items-end gap-4 sm:col-span-2 lg:col-span-3 xl:col-span-6">
        <noscript>
          <button type="submit" className="btn btn-outline btn-sm">
            {labels.apply}
          </button>
        </noscript>
        {hasFilters ? (
          <button
            type="button"
            className="link-line text-sm"
            onClick={() => {
              formRef.current?.querySelectorAll("select").forEach((s) => (s.value = ""));
              onChange({});
            }}
          >
            {labels.reset}
          </button>
        ) : null}
      </div>
    </form>
  );
}
