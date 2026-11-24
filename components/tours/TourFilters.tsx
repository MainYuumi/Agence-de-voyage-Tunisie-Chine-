"use client";

import { useRef } from "react";
import { useRouter, usePathname } from "@/i18n/navigation";

type Option = { value: string; label: string };
type Field = { name: string; label: string; options: Option[]; value: string };

/**
 * Plain GET form: works without JavaScript (Apply button), and with JavaScript
 * each change updates the URL immediately.
 */
export function TourFilters({ fields, labels }: { fields: Field[]; labels: { apply: string; reset: string; filters: string } }) {
  const router = useRouter();
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);

  const update = () => {
    const form = formRef.current;
    if (!form) return;
    const params = new URLSearchParams();
    new FormData(form).forEach((v, k) => {
      if (typeof v === "string" && v) params.set(k, v);
    });
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const hasFilters = fields.some((f) => f.name !== "sort" && f.value);

  return (
    <form ref={formRef} method="get" aria-label={labels.filters} className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`filter-${f.name}`} className="field-label">
            {f.label}
          </label>
          <select id={`filter-${f.name}`} name={f.name} defaultValue={f.value} onChange={update} className="field">
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      <div className="flex items-end gap-4 sm:col-span-2 lg:col-span-5">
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
              formRef.current?.reset();
              formRef.current?.querySelectorAll("select").forEach((s) => (s.value = ""));
              router.replace(pathname, { scroll: false });
            }}
          >
            {labels.reset}
          </button>
        ) : null}
      </div>
    </form>
  );
}
