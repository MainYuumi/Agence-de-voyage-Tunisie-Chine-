"use client";

import { FormProvider, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { tourSchema, type TourFormInput, type TourFormOutput } from "@/lib/admin-validators";
import { deleteTour, saveTour } from "@/lib/actions/admin";
import { REGION_FR, THEMES, TOUR_REGIONS } from "@/lib/constants";
import { photoSrc } from "@/lib/images";
import { TND_PER_EUR, eurToMillimes } from "@/lib/pricing";
import { AdminField, TextField, TrFields, errorAt } from "./editor/fields";
import { LangProvider } from "./editor/lang";
import { ImageField, type PhotoUsage } from "./editor/ImageField";
import { SlugField } from "./editor/SlugField";
import { ConfirmDelete, EditorBar, PreviewDialog } from "./editor/chrome";
import { useEditorActions } from "./editor/useEditorActions";
import { TourPreview } from "./editor/previews";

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

function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="space-y-6 border border-rule bg-surface p-5 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-serif text-2xl">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function TourForm({ initial, id, usage }: { initial: TourFormInput; id?: string; usage: PhotoUsage }) {
  const form = useForm<TourFormInput, unknown, TourFormOutput>({ resolver: zodResolver(tourSchema), defaultValues: initial });
  return (
    <FormProvider {...form}>
      <LangProvider>
        <TourInner form={form} id={id} usage={usage} />
      </LangProvider>
    </FormProvider>
  );
}

function TourInner({ form, id, usage }: { form: ReturnType<typeof useForm<TourFormInput, unknown, TourFormOutput>>; id?: string; usage: PhotoUsage }) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = form;
  const days = useFieldArray({ control, name: "days" });
  const images = useFieldArray({ control, name: "images" });
  const priceEur = useWatch({ control, name: "priceEur" });
  const singleEur = useWatch({ control, name: "singleSupplementEur" });
  const hero = (useWatch({ control, name: "heroImage" }) as string | undefined) ?? "";
  const gallery = (useWatch({ control, name: "images" }) as { url: string }[] | undefined) ?? [];
  const taken = [hero, ...gallery.map((g) => g.url)].filter(Boolean).map(photoSrc);

  const a = useEditorActions<TourFormInput, TourFormOutput>({
    form,
    id,
    base: "/admin/circuits",
    listHref: "/admin/circuits",
    save: (data) => saveTour(data, id),
    remove: id ? () => deleteTour(id) : undefined,
  });
  const ownerKey = `tour:${id ?? "new"}`;

  return (
    <form onSubmit={(e) => (e.preventDefault(), a.submit())} noValidate className="space-y-8">
      <EditorBar
        published={a.published}
        onPublishedChange={a.setPublished}
        dirty={a.dirty}
        saving={a.saving}
        message={a.message}
        error={a.error}
        canDelete={Boolean(id)}
        onPreview={() => a.setPreviewOpen(true)}
        onSave={a.submit}
        onDelete={() => a.setDeleteOpen(true)}
      />

      <Section title="Textes">
        <TrFields base="title" label="Titre" />
        <TrFields base="subtitle" label="Sous-titre" textarea rows={2} />
        <TrFields base="description" label="Description" rich rows={10} />
        <TrFields base="whyLove" label="Pourquoi les voyageurs l’adorent" textarea rows={5} hint="Un point par ligne" />
        <TrFields base="included" label="Inclus" textarea rows={6} hint="Un élément par ligne" />
        <TrFields base="excluded" label="Non inclus" textarea rows={5} hint="Un élément par ligne" />
        <TrFields base="accommodations" label="Hébergements" textarea rows={5} hint="« Lieu · description » sur chaque ligne" />
      </Section>

      <Section title="Image principale">
        <ImageField
          name="heroImage"
          label="Photo principale"
          usage={usage}
          ownerKey={ownerKey}
          takenHere={taken}
          onChoose={(key) => setValue("heroImage", key, { shouldDirty: true, shouldValidate: true })}
        />
      </Section>

      <Section title="Réglages">
        <div className="grid gap-6 md:grid-cols-3">
          <SlugField model="tour" id={id} pathPrefix="/circuits/" onStateChange={a.setSlugState} />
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
          <TextField name="priceEur" label="Prix par personne (€)" type="number" min={0} number hint="Éviter le 4, privilégier le 8" />
          <TextField name="singleSupplementEur" label="Supplément single (€)" type="number" min={0} number />
          <TextField
            name="priceTnd"
            label="Prix par personne (TND)"
            type="number"
            min={0}
            number
            hint={`Montant débité via Konnect. Au taux fixe (1 € = ${String(TND_PER_EUR).replace(".", ",")} TND) : ${eurToMillimes(Number(priceEur) || 0) / 1000} TND`}
          />
          <TextField
            name="singleSupplementTnd"
            label="Supplément single (TND)"
            type="number"
            min={0}
            number
            hint={`Au taux fixe : ${eurToMillimes(Number(singleEur) || 0) / 1000} TND`}
          />
          <TextField name="sortOrder" label="Ordre d’affichage" type="number" min={0} number />
        </div>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="check" {...register("featured")} /> Mis en avant sur l’accueil
        </label>
      </Section>

      <Section
        title={`Programme (${days.fields.length} jours)`}
        aside={
          <button type="button" className="btn btn-outline btn-sm" onClick={() => days.append(emptyDay)}>
            <Plus size={14} strokeWidth={1.25} aria-hidden /> Ajouter un jour
          </button>
        }
      >
        {errorAt(errors, "days") ? <p className="field-error">{errorAt(errors, "days")}</p> : null}
        <ol className="space-y-6">
          {days.fields.map((field, i) => (
            <li key={field.id} className="space-y-5 border border-rule bg-sand/60 p-5">
              <div className="flex items-center justify-between">
                <p className="caption">Jour {i + 1}</p>
                <div className="flex gap-1">
                  <button type="button" className="p-2 disabled:opacity-30" disabled={i === 0} onClick={() => days.move(i, i - 1)} aria-label={`Monter le jour ${i + 1}`}>
                    <ArrowUp size={16} strokeWidth={1.25} />
                  </button>
                  <button type="button" className="p-2 disabled:opacity-30" disabled={i === days.fields.length - 1} onClick={() => days.move(i, i + 1)} aria-label={`Descendre le jour ${i + 1}`}>
                    <ArrowDown size={16} strokeWidth={1.25} />
                  </button>
                  <button type="button" className="p-2 text-danger" onClick={() => days.remove(i)} aria-label={`Supprimer le jour ${i + 1}`}>
                    <X size={16} strokeWidth={1.25} />
                  </button>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <TextField name={`days.${i}.place`} label="Lieu" />
                <TextField name={`days.${i}.lat`} label="Latitude" type="number" step="0.001" number />
                <TextField name={`days.${i}.lng`} label="Longitude" type="number" step="0.001" number />
              </div>
              <TrFields base={`days.${i}.title`} label="Titre du jour" />
              <TrFields base={`days.${i}.description`} label="Description" textarea rows={4} />
            </li>
          ))}
        </ol>
      </Section>

      <Section
        title={`Galerie (${images.fields.length})`}
        aside={
          <button type="button" className="btn btn-outline btn-sm" onClick={() => images.append(emptyImage)}>
            <Plus size={14} strokeWidth={1.25} aria-hidden /> Ajouter une image
          </button>
        }
      >
        <ol className="space-y-6">
          {images.fields.map((field, i) => (
            <li key={field.id} className="space-y-5 border border-rule bg-sand/60 p-5">
              <div className="flex items-center justify-between">
                <p className="caption">Image {i + 1}</p>
                <button type="button" className="p-2 text-danger" onClick={() => images.remove(i)} aria-label={`Supprimer l’image ${i + 1}`}>
                  <X size={16} strokeWidth={1.25} />
                </button>
              </div>
              <ImageField
                name={`images.${i}.url`}
                label="Photo"
                usage={usage}
                ownerKey={ownerKey}
                takenHere={taken}
                onChoose={(_, p) =>
                  setValue(`images.${i}`, { url: p.src, altZh: p.alt.zh, altFr: p.alt.fr, altEn: p.alt.en, credit: p.credit, width: p.width, height: p.height }, { shouldDirty: true, shouldValidate: true })
                }
              />
              <TextField name={`images.${i}.credit`} label="Crédit photo" hint="Rempli automatiquement avec la photo choisie" />
              <TrFields base={`images.${i}.alt`} label="Texte alternatif" hint="Rempli automatiquement avec la photo choisie" />
            </li>
          ))}
        </ol>
      </Section>

      <PreviewDialog open={a.previewOpen} onClose={() => a.setPreviewOpen(false)}>
        <TourPreview />
      </PreviewDialog>
      <ConfirmDelete open={a.deleteOpen} name={form.getValues("titleFr")} error={a.deleteError} pending={a.deleting} onCancel={() => a.setDeleteOpen(false)} onConfirm={a.confirmDelete} />
    </form>
  );
}
