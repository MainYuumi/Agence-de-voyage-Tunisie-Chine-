"use client";

import { useEffect, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { isSlugAvailable } from "@/lib/actions/admin";
import { slugify } from "@/lib/slug";
import { AdminField, errorAt } from "./fields";

type State = "idle" | "checking" | "available" | "taken" | "invalid";

/**
 * Slug generated from the French title (new items only, until edited by hand),
 * editable, with a live uniqueness check against the database.
 */
export function SlugField({ model, id, pathPrefix, onStateChange }: { model: "tour" | "experience" | "article"; id?: string; pathPrefix: string; onStateChange?: (s: State) => void }) {
  const {
    register,
    setValue,
    control,
    formState: { errors },
  } = useFormContext();
  const title = (useWatch({ control, name: "titleFr" }) as string | undefined) ?? "";
  const slug = (useWatch({ control, name: "slug" }) as string | undefined) ?? "";
  const touched = useRef(Boolean(id));
  const [state, setState] = useState<State>("idle");
  const field = register("slug");

  useEffect(() => {
    if (touched.current) return;
    setValue("slug", slugify(title), { shouldDirty: true, shouldValidate: false });
  }, [title, setValue]);

  useEffect(() => {
    const next = (s: State) => {
      setState(s);
      onStateChange?.(s);
    };
    if (!slug) return next("idle");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 3) return next("invalid");
    next("checking");
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await isSlugAvailable(model, slug, id);
        if (!cancelled) next(res.available ? "available" : "taken");
      } catch {
        if (!cancelled) next("idle");
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // onStateChange is a stable setter from the form
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, model, id]);

  const error = errorAt(errors, "slug");
  const note =
    state === "checking" ? (
      <span className="text-muted">Vérification…</span>
    ) : state === "available" ? (
      <span className="text-ok">Disponible</span>
    ) : state === "taken" ? (
      <span className="text-danger">Déjà utilisé par un autre contenu</span>
    ) : state === "invalid" ? (
      <span className="text-danger">3 caractères minimum : minuscules, chiffres et tirets</span>
    ) : null;

  return (
    <AdminField id="slug" label="Adresse (slug)" error={error} hint={<>{pathPrefix}{slug || "…"}</>}>
      <input
        id="slug"
        className="field"
        autoComplete="off"
        spellCheck={false}
        aria-invalid={error || state === "taken" ? true : undefined}
        {...field}
        onChange={(e) => {
          touched.current = true;
          field.onChange(e);
        }}
      />
      <div className="mt-1 flex flex-wrap items-center gap-4 text-xs" aria-live="polite">
        {note}
        <button
          type="button"
          className="link-quiet"
          onClick={() => {
            touched.current = false;
            setValue("slug", slugify(title), { shouldDirty: true, shouldValidate: true });
          }}
        >
          Régénérer depuis le titre FR
        </button>
      </div>
    </AdminField>
  );
}
