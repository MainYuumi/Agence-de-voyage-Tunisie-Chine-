"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { articleSchema, experienceSchema, type ArticleFormInput, type ExperienceFormInput } from "@/lib/admin-validators";
import { saveArticle, saveExperience, type ActionResult } from "@/lib/actions/admin";
import { REGION_FR, REGIONS } from "@/lib/constants";
import { AdminField, ImageRefInput, PhotoKeysDatalist, TrFields } from "./fields";

function useSave<T extends Record<string, unknown>>(base: string, id: string | undefined, setError: (p: Path<T>, e: { message: string }) => void) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const run = (fn: () => Promise<ActionResult>) => {
    setServerError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) {
        setServerError(res.error);
        for (const [path, message] of Object.entries(res.fieldErrors ?? {})) setError(path as Path<T>, { message });
        return;
      }
      setSaved(true);
      if (!id && res.id) router.push(`${base}/${res.id}`);
      else router.refresh();
    });
  };
  return { run, serverError, saved, pending };
}

function SaveBar({ pending, saved, error, label }: { pending: boolean; saved: boolean; error: string | null; label: string }) {
  return (
    <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-6 border-t border-rule bg-sand/95 px-5 py-4 md:-mx-10 md:px-10">
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Enregistrement…" : label}
      </button>
      <p aria-live="polite" className="text-sm">
        {error ? <span className="text-danger">{error}</span> : saved ? <span className="text-ok">Enregistré.</span> : null}
      </p>
    </div>
  );
}

export function ExperienceForm({ initial, id }: { initial: ExperienceFormInput; id?: string }) {
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<ExperienceFormInput>({ resolver: zodResolver(experienceSchema), defaultValues: initial });
  const { run, serverError, saved, pending } = useSave<ExperienceFormInput>("/admin/experiences", id, setError);

  return (
    <form onSubmit={handleSubmit((data) => run(() => saveExperience(data, id)))} noValidate className="space-y-10">
      <PhotoKeysDatalist />
      <div className="grid gap-6 md:grid-cols-4">
        <AdminField id="slug" label="Slug" error={errors.slug?.message}>
          <input id="slug" className="field" {...register("slug")} />
        </AdminField>
        <AdminField id="priceEur" label="Prix par personne (€)" error={errors.priceEur?.message}>
          <input id="priceEur" type="number" className="field" {...register("priceEur", { valueAsNumber: true })} />
        </AdminField>
        <AdminField id="durationHours" label="Durée (heures)" error={errors.durationHours?.message}>
          <input id="durationHours" type="number" step="0.5" className="field" {...register("durationHours", { valueAsNumber: true })} />
        </AdminField>
        <AdminField id="sortOrder" label="Ordre" error={errors.sortOrder?.message}>
          <input id="sortOrder" type="number" className="field" {...register("sortOrder", { valueAsNumber: true })} />
        </AdminField>
      </div>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" className="check" {...register("published")} /> Publiée
      </label>
      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <ImageRefInput<ExperienceFormInput> name="image" label="Image" register={register} errors={errors} value={watch("image")} />
        <AdminField id="imageCredit" label="Crédit photo" error={errors.imageCredit?.message}>
          <input id="imageCredit" className="field" {...register("imageCredit")} />
        </AdminField>
        <AdminField id="region" label="Région" error={errors.region?.message}>
          <select id="region" className="field" {...register("region")}>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {REGION_FR[r]}
              </option>
            ))}
          </select>
        </AdminField>
      </div>
      <TrFields base="title" label="Titre" register={register} errors={errors} />
      <TrFields base="place" label="Lieu" register={register} errors={errors} />
      <TrFields base="description" label="Description" register={register} errors={errors} textarea rows={6} />
      <SaveBar pending={pending} saved={saved} error={serverError} label={id ? "Enregistrer" : "Créer l’expérience"} />
    </form>
  );
}

export function ArticleForm({ initial, id }: { initial: ArticleFormInput; id?: string }) {
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<ArticleFormInput>({ resolver: zodResolver(articleSchema), defaultValues: initial });
  const { run, serverError, saved, pending } = useSave<ArticleFormInput>("/admin/journal", id, setError);

  return (
    <form onSubmit={handleSubmit((data) => run(() => saveArticle(data, id)))} noValidate className="space-y-10">
      <PhotoKeysDatalist />
      <div className="grid gap-6 md:grid-cols-3">
        <AdminField id="slug" label="Slug" error={errors.slug?.message}>
          <input id="slug" className="field" {...register("slug")} />
        </AdminField>
        <AdminField id="author" label="Auteur" error={errors.author?.message}>
          <input id="author" className="field" {...register("author")} />
        </AdminField>
        <AdminField id="publishedAt" label="Date de publication" error={errors.publishedAt?.message}>
          <input id="publishedAt" type="date" className="field" {...register("publishedAt")} />
        </AdminField>
      </div>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" className="check" {...register("published")} /> Publié
      </label>
      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <ImageRefInput<ArticleFormInput> name="coverImage" label="Image de couverture" register={register} errors={errors} value={watch("coverImage")} />
        <AdminField id="coverCredit" label="Crédit photo" error={errors.coverCredit?.message}>
          <input id="coverCredit" className="field" {...register("coverCredit")} />
        </AdminField>
      </div>
      <TrFields base="title" label="Titre" register={register} errors={errors} />
      <TrFields base="excerpt" label="Chapô" register={register} errors={errors} textarea rows={3} />
      <TrFields base="body" label="Texte" register={register} errors={errors} textarea rows={14} hint="Paragraphes séparés par une ligne vide" />
      <SaveBar pending={pending} saved={saved} error={serverError} label={id ? "Enregistrer" : "Publier l’article"} />
    </form>
  );
}
