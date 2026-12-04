"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useWatch, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import type { ActionResult } from "@/lib/actions/admin";
import { langStatus } from "@/lib/lang-status";
import { errorPaths, firstErrorLang } from "./error-paths";
import { useActiveLang } from "./lang";
import { useEditorShortcuts } from "./chrome";

export function useEditorActions<TIn extends FieldValues, TOut extends FieldValues>({
  form,
  id,
  base,
  listHref,
  save,
  remove,
}: {
  form: UseFormReturn<TIn, unknown, TOut>;
  id?: string;
  /** e.g. "/admin/journal" */
  base: string;
  listHref: string;
  save: (data: TOut) => Promise<ActionResult>;
  remove?: () => Promise<ActionResult>;
}) {
  const router = useRouter();
  const { active, setActive } = useActiveLang();
  const [serverError, setServerError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(useSearchParams().get("saved") ? "Enregistré." : null);
  const [saving, startSave] = useTransition();
  const [deleting, startDelete] = useTransition();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [slugState, setSlugState] = useState<string>("idle");

  const { control, setValue, setError, getValues, reset, handleSubmit, formState } = form;
  const published = Boolean(useWatch({ control, name: "published" as Path<TIn> }));
  const dirty = formState.isDirty;

  const onValid = (data: TOut) => {
    setServerError(null);
    setMessage(null);
    startSave(async () => {
      const res = await save(data);
      if (!res.ok) {
        setServerError(res.error);
        for (const [path, msg] of Object.entries(res.fieldErrors ?? {})) setError(path as Path<TIn>, { message: msg });
        const lang = firstErrorLang(Object.keys(res.fieldErrors ?? {}), active);
        if (lang) setActive(lang);
        return;
      }
      reset(getValues());
      setMessage("Enregistré.");
      if (!id && res.id) router.replace(`${base}/${res.id}?saved=1`);
      else router.refresh();
    });
  };

  const onInvalid = () => {
    setMessage(null);
    const lang = firstErrorLang(errorPaths(form.formState.errors), active);
    if (lang) setActive(lang);
    setServerError("Vérifiez les champs signalés.");
  };

  const submit = () => {
    setServerError(null);
    if (slugState === "taken") {
      setServerError("Ce slug est déjà utilisé : choisissez-en un autre.");
      return;
    }
    if (getValues("published" as Path<TIn>)) {
      const status = langStatus(getValues());
      const bad = (["Zh", "Fr", "En"] as const).find((l) => !status[l].complete);
      if (bad) {
        setActive(bad);
        setServerError(`Publication impossible : la version ${bad === "Zh" ? "chinoise" : bad === "Fr" ? "française" : "anglaise"} est incomplète.`);
        // still run the validation so every empty field is flagged
        void handleSubmit(onValid, () => undefined)();
        return;
      }
    }
    void handleSubmit(onValid, onInvalid)();
  };

  useEditorShortcuts({ dirty, onSave: submit });

  const confirmDelete = () => {
    if (!remove) return;
    setDeleteError(null);
    startDelete(async () => {
      const res = await remove();
      if (!res.ok) {
        setDeleteError(res.error);
        return;
      }
      reset(getValues());
      router.push(listHref);
    });
  };

  return {
    published,
    setPublished: (next: boolean) => setValue("published" as Path<TIn>, next as never, { shouldDirty: true, shouldValidate: true }),
    dirty,
    saving,
    message,
    error: serverError,
    submit,
    previewOpen,
    setPreviewOpen,
    deleteOpen,
    setDeleteOpen,
    deleteError,
    deleting,
    confirmDelete,
    slugState,
    setSlugState,
  };
}
