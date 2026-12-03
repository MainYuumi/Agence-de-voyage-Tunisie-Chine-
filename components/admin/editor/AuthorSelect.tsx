"use client";

import { useFormContext } from "react-hook-form";
import { AdminField, errorAt } from "./fields";

/** Author chosen from a list (administrators and past authors); a value no longer in the list stays selectable. */
export function AuthorSelect({ authors, name = "author" }: { authors: string[]; name?: string }) {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext();
  const current = watch(name) as string;
  const options = current && !authors.includes(current) ? [current, ...authors] : authors;
  const error = errorAt(errors, name);
  return (
    <AdminField id={name} label="Auteur" error={error}>
      <select id={name} className="field" aria-invalid={error ? true : undefined} {...register(name)}>
        <option value="">Choisir un auteur…</option>
        {options.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>
    </AdminField>
  );
}
