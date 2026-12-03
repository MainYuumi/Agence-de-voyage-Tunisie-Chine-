"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { tourSchema, type TourFormInput, type TourFormOutput } from "@/lib/admin-validators";
import { saveTour } from "@/lib/actions/admin";
import { REGION_FR, THEMES, TOUR_REGIONS } from "@/lib/constants";
import { PHOTOS, isPhotoKey } from "@/lib/images";
import { TND_PER_EUR, eurToMillimes } from "@/lib/pricing";
import { AdminField, ImageRefInput, PhotoKeysDatalist, TrFields, errorAt } from "./fields";

const THEME_FR: Record<string, string> = {
  ksour: "Architecture berbère",
  desert: "Désert",
  oasis: "Oasis",
  heritage: "Patrimoine",
  island: "Île",
  forest: "Forêts et montagne",
  coast: "Côte et ports",
  grand: "Grand voyage",
};

const emptyDay = { titleZh: "", titleFr: "", titleEn: "", descriptionZh: "", descriptionFr: "", descriptionEn: "", place: "", lat: 33.9, lng: 8.13 };
const emptyImage = { url: "", altZh: "", altFr: "", altEn: "", credit: "", width: 1600, height: 1067 };

export function TourForm({ initial, id }: { initial: TourFormInput; id?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    setValue,
    formState: { errors },
  } = useForm<TourFormInput, unknown, TourFormOutput>({ resolver: zodResolver(tourSchema), defaultValues: initial });

  const days = useFieldArray({ control, name: "days" });
  const images = useFieldArray({ control, name: "images" });

  const onSubmit = (data: TourFormOutput) => {
    setServerError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await saveTour(data, id);
      if (!res.ok) {
        setServerError(res.error);
        for (const [path, message] of Object.entries(res.fieldErrors ?? {})) setError(path as Path<TourFormInput>, { message });
        return;
      }
      setSaved(true);
      if (!id && res.id) router.push(`/admin/circuits/${res.id}`);
      else router.refresh();
    });
  };

  /** Fill alt texts and dimensions from the photo library when a known key is typed. */
  const fillFromLibrary = (index: number) => {
    const url = watch(`images.${index}.url`);
    if (!url || !isPhotoKey(url)) return;
    const p = PHOTOS[url];
    setValue(`images.${index}`, { url: p.src, altZh: p.alt.zh, altFr: p.alt.fr, altEn: p.alt.en, credit: p.credit, width: p.width, height: p.height });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-14">
      <PhotoKeysDatalist />

      <section className="space-y-6">
        <h2 className="font-serif text-2xl">Général</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <AdminField id="slug" label="Slug (URL)" error={errors.slug?.message} hint="ex. sahara-prive-douz">
            <input id="slug" className="field" {...register("slug")} />
          </AdminField>
          <AdminField id="region" label="Région" error={errors.region?.message}>
            <select id="region" className="field" {...register("region")}>
              {TOUR_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {REGION_FR[r]}
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField id="theme" label="Thème" error={errors.theme?.message}>
            <select id="theme" className="field" {...register("theme")}>
              {THEMES.map((t) => (
                <option key={t} value={t}>
                  {THEME_FR[t]}
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField id="priceEur" label="Prix par personne (€)" error={errors.priceEur?.message} hint="Éviter le 4, privilégier le 8">
            <input id="priceEur" type="number" min={0} className="field" {...register("priceEur", { valueAsNumber: true })} />
          </AdminField>
          <AdminField id="singleSupplementEur" label="Supplément single (€)" error={errors.singleSupplementEur?.message}>
            <input id="singleSupplementEur" type="number" min={0} className="field" {...register("singleSupplementEur", { valueAsNumber: true })} />
          </AdminField>
          <AdminField
            id="priceTnd"
            label="Prix par personne (TND)"
            error={errors.priceTnd?.message}
            hint={`Montant débité via Konnect. Au taux fixe (1 € = ${String(TND_PER_EUR).replace(".", ",")} TND) : ${eurToMillimes(Number(watch("priceEur")) || 0) / 1000} TND`}
          >
            <input id="priceTnd" type="number" min={0} className="field" {...register("priceTnd", { valueAsNumber: true })} />
          </AdminField>
          <AdminField
            id="singleSupplementTnd"
            label="Supplément single (TND)"
            error={errors.singleSupplementTnd?.message}
            hint={`Au taux fixe : ${eurToMillimes(Number(watch("singleSupplementEur")) || 0) / 1000} TND`}
          >
            <input id="singleSupplementTnd" type="number" min={0} className="field" {...register("singleSupplementTnd", { valueAsNumber: true })} />
          </AdminField>
          <AdminField id="sortOrder" label="Ordre d’affichage" error={errors.sortOrder?.message}>
            <input id="sortOrder" type="number" min={0} className="field" {...register("sortOrder", { valueAsNumber: true })} />
          </AdminField>
        </div>
        <div className="flex flex-wrap gap-8">
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" className="check" {...register("published")} /> Publié (sinon brouillon)
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" className="check" {...register("featured")} /> Mis en avant sur l’accueil
          </label>
        </div>
        <ImageRefInput<TourFormInput> name="heroImage" label="Image principale" register={register} errors={errors} value={watch("heroImage")} />
      </section>

      <section className="space-y-6">
        <h2 className="font-serif text-2xl">Textes</h2>
        <TrFields base="title" label="Titre" register={register} errors={errors} />
        <TrFields base="subtitle" label="Sous-titre" register={register} errors={errors} textarea rows={2} />
        <TrFields base="description" label="Description" register={register} errors={errors} textarea rows={8} hint="Paragraphes séparés par une ligne vide" />
        <TrFields base="whyLove" label="Pourquoi les voyageurs l’adorent" register={register} errors={errors} textarea rows={5} hint="Un point par ligne" />
        <TrFields base="included" label="Inclus" register={register} errors={errors} textarea rows={6} hint="Un élément par ligne" />
        <TrFields base="excluded" label="Non inclus" register={register} errors={errors} textarea rows={5} hint="Un élément par ligne" />
        <TrFields base="accommodations" label="Hébergements" register={register} errors={errors} textarea rows={5} hint="« Lieu · description » sur chaque ligne" />
      </section>

      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl">Programme ({days.fields.length} jours)</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => days.append(emptyDay)}>
            <Plus size={14} strokeWidth={1.25} aria-hidden /> Ajouter un jour
          </button>
        </div>
        {errorAt(errors, "days") ? <p className="field-error">{errorAt(errors, "days")}</p> : null}
        <ol className="space-y-6">
          {days.fields.map((field, i) => (
            <li key={field.id} className="space-y-5 border border-rule bg-surface p-5">
              <div className="flex items-center justify-between">
                <p className="caption">Jour {i + 1}</p>
                <div className="flex gap-1">
                  <button type="button" className="p-2 disabled:opacity-30" disabled={i === 0} onClick={() => days.move(i, i - 1)} aria-label={`Monter le jour ${i + 1}`}>
                    <ArrowUp size={16} strokeWidth={1.25} />
                  </button>
                  <button
                    type="button"
                    className="p-2 disabled:opacity-30"
                    disabled={i === days.fields.length - 1}
                    onClick={() => days.move(i, i + 1)}
                    aria-label={`Descendre le jour ${i + 1}`}
                  >
                    <ArrowDown size={16} strokeWidth={1.25} />
                  </button>
                  <button type="button" className="p-2 text-danger" onClick={() => days.remove(i)} aria-label={`Supprimer le jour ${i + 1}`}>
                    <X size={16} strokeWidth={1.25} />
                  </button>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <AdminField id={`days-${i}-place`} label="Lieu" error={errorAt(errors, `days.${i}.place`)}>
                  <input id={`days-${i}-place`} className="field" {...register(`days.${i}.place`)} />
                </AdminField>
                <AdminField id={`days-${i}-lat`} label="Latitude" error={errorAt(errors, `days.${i}.lat`)}>
                  <input id={`days-${i}-lat`} type="number" step="0.001" className="field" {...register(`days.${i}.lat`, { valueAsNumber: true })} />
                </AdminField>
                <AdminField id={`days-${i}-lng`} label="Longitude" error={errorAt(errors, `days.${i}.lng`)}>
                  <input id={`days-${i}-lng`} type="number" step="0.001" className="field" {...register(`days.${i}.lng`, { valueAsNumber: true })} />
                </AdminField>
              </div>
              <TrFields base={`days.${i}.title`} label="Titre du jour" register={register} errors={errors} />
              <TrFields base={`days.${i}.description`} label="Description" register={register} errors={errors} textarea rows={3} />
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl">Galerie ({images.fields.length})</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => images.append(emptyImage)}>
            <Plus size={14} strokeWidth={1.25} aria-hidden /> Ajouter une image
          </button>
        </div>
        <ol className="space-y-6">
          {images.fields.map((field, i) => (
            <li key={field.id} className="space-y-5 border border-rule bg-surface p-5">
              <div className="flex items-center justify-between">
                <p className="caption">Image {i + 1}</p>
                <button type="button" className="p-2 text-danger" onClick={() => images.remove(i)} aria-label={`Supprimer l’image ${i + 1}`}>
                  <X size={16} strokeWidth={1.25} />
                </button>
              </div>
              <div onBlur={() => fillFromLibrary(i)}>
                <ImageRefInput<TourFormInput> name={`images.${i}.url`} label="Image" register={register} errors={errors} value={watch(`images.${i}.url`)} />
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <AdminField id={`images-${i}-credit`} label="Crédit photo" error={errorAt(errors, `images.${i}.credit`)}>
                  <input id={`images-${i}-credit`} className="field" {...register(`images.${i}.credit`)} />
                </AdminField>
                <AdminField id={`images-${i}-width`} label="Largeur (px)" error={errorAt(errors, `images.${i}.width`)}>
                  <input id={`images-${i}-width`} type="number" className="field" {...register(`images.${i}.width`, { valueAsNumber: true })} />
                </AdminField>
                <AdminField id={`images-${i}-height`} label="Hauteur (px)" error={errorAt(errors, `images.${i}.height`)}>
                  <input id={`images-${i}-height`} type="number" className="field" {...register(`images.${i}.height`, { valueAsNumber: true })} />
                </AdminField>
              </div>
              <TrFields base={`images.${i}.alt`} label="Texte alternatif" register={register} errors={errors} />
            </li>
          ))}
        </ol>
      </section>

      <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-6 border-t border-rule bg-sand/95 px-5 py-4 md:-mx-10 md:px-10">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Enregistrement…" : id ? "Enregistrer" : "Créer le circuit"}
        </button>
        <p aria-live="polite" className="text-sm">
          {serverError ? <span className="text-danger">{serverError}</span> : saved ? <span className="text-ok">Enregistré.</span> : null}
          {Object.keys(errors).length > 0 && !serverError ? <span className="text-danger">Vérifiez les champs signalés.</span> : null}
        </p>
      </div>
    </form>
  );
}
