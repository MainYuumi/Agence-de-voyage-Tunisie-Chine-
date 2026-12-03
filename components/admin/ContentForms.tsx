"use client";

import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { articleSchema, experienceSchema, type ArticleFormInput, type ExperienceFormInput } from "@/lib/admin-validators";
import { deleteArticle, deleteExperience, saveArticle, saveExperience } from "@/lib/actions/admin";
import { REGION_FR, REGIONS } from "@/lib/constants";
import { AdminField, TextField, TrFields } from "./editor/fields";
import { LangProvider } from "./editor/lang";
import { ImageField, type PhotoUsage } from "./editor/ImageField";
import { SlugField } from "./editor/SlugField";
import { AuthorSelect } from "./editor/AuthorSelect";
import { ConfirmDelete, EditorBar, PreviewDialog } from "./editor/chrome";
import { useEditorActions } from "./editor/useEditorActions";
import { ArticlePreview, ExperiencePreview } from "./editor/previews";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-6 border border-rule bg-surface p-5 md:p-8">
      <h2 className="font-serif text-2xl">{title}</h2>
      {children}
    </section>
  );
}

export function ExperienceForm({ initial, id, usage }: { initial: ExperienceFormInput; id?: string; usage: PhotoUsage }) {
  const form = useForm<ExperienceFormInput>({ resolver: zodResolver(experienceSchema), defaultValues: initial });
  return (
    <FormProvider {...form}>
      <LangProvider>
        <ExperienceInner form={form} id={id} usage={usage} />
      </LangProvider>
    </FormProvider>
  );
}

function ExperienceInner({ form, id, usage }: { form: ReturnType<typeof useForm<ExperienceFormInput>>; id?: string; usage: PhotoUsage }) {
  const a = useEditorActions<ExperienceFormInput, ExperienceFormInput>({
    form,
    id,
    base: "/admin/experiences",
    listHref: "/admin/experiences",
    save: (data) => saveExperience(data, id),
    remove: id ? () => deleteExperience(id) : undefined,
  });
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
        <TrFields base="place" label="Lieu" />
        <TrFields base="description" label="Description" rich rows={10} />
      </Section>
      <Section title="Photo">
        <ImageField
          name="image"
          label="Photo de l’expérience"
          usage={usage}
          ownerKey={`experience:${id ?? "new"}`}
          onChoose={(key, p) => {
            form.setValue("image", key, { shouldDirty: true, shouldValidate: true });
            form.setValue("imageCredit", p.credit, { shouldDirty: true, shouldValidate: true });
          }}
        />
        <TextField name="imageCredit" label="Crédit photo" hint="Rempli automatiquement avec la photo choisie" />
      </Section>
      <Section title="Réglages">
        <div className="grid gap-6 md:grid-cols-2">
          <SlugField model="experience" id={id} pathPrefix="/experiences#" onStateChange={a.setSlugState} />
          <AdminField id="region" label="Région">
            <select id="region" className="field" {...form.register("region")}>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {REGION_FR[r]}
                </option>
              ))}
            </select>
          </AdminField>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <TextField name="priceEur" label="Prix par personne (€)" type="number" number />
          <TextField name="durationHours" label="Durée (heures)" type="number" step="0.5" number />
          <TextField name="sortOrder" label="Ordre d’affichage" type="number" number />
        </div>
      </Section>
      <PreviewDialog open={a.previewOpen} onClose={() => a.setPreviewOpen(false)}>
        <ExperiencePreview />
      </PreviewDialog>
      <ConfirmDelete open={a.deleteOpen} name={form.getValues("titleFr")} error={a.deleteError} pending={a.deleting} onCancel={() => a.setDeleteOpen(false)} onConfirm={a.confirmDelete} />
    </form>
  );
}

export function ArticleForm({ initial, id, usage, authors }: { initial: ArticleFormInput; id?: string; usage: PhotoUsage; authors: string[] }) {
  const form = useForm<ArticleFormInput>({ resolver: zodResolver(articleSchema), defaultValues: initial });
  return (
    <FormProvider {...form}>
      <LangProvider>
        <ArticleInner form={form} id={id} usage={usage} authors={authors} />
      </LangProvider>
    </FormProvider>
  );
}

function ArticleInner({ form, id, usage, authors }: { form: ReturnType<typeof useForm<ArticleFormInput>>; id?: string; usage: PhotoUsage; authors: string[] }) {
  const a = useEditorActions<ArticleFormInput, ArticleFormInput>({
    form,
    id,
    base: "/admin/journal",
    listHref: "/admin/journal",
    save: (data) => saveArticle(data, id),
    remove: id ? () => deleteArticle(id) : undefined,
  });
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
        <TrFields base="excerpt" label="Chapô" textarea rows={3} />
        <TrFields base="body" label="Texte" rich rows={18} />
      </Section>
      <Section title="Image de couverture">
        <ImageField
          name="coverImage"
          label="Photo de couverture"
          usage={usage}
          ownerKey={`article:${id ?? "new"}`}
          onChoose={(key, p) => {
            form.setValue("coverImage", key, { shouldDirty: true, shouldValidate: true });
            form.setValue("coverCredit", p.credit, { shouldDirty: true, shouldValidate: true });
          }}
        />
        <TextField name="coverCredit" label="Crédit photo" hint="Rempli automatiquement avec la photo choisie" />
      </Section>
      <Section title="Réglages">
        <div className="grid gap-6 md:grid-cols-3">
          <SlugField model="article" id={id} pathPrefix="/journal/" onStateChange={a.setSlugState} />
          <AuthorSelect authors={authors} />
          <TextField name="publishedAt" label="Date de publication" type="date" />
        </div>
      </Section>
      <PreviewDialog open={a.previewOpen} onClose={() => a.setPreviewOpen(false)}>
        <ArticlePreview />
      </PreviewDialog>
      <ConfirmDelete open={a.deleteOpen} name={form.getValues("titleFr")} error={a.deleteError} pending={a.deleting} onCancel={() => a.setDeleteOpen(false)} onConfirm={a.confirmDelete} />
    </form>
  );
}
