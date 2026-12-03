"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { ImageIcon, Search, X } from "lucide-react";
import { creditLine, photoSrc, resolvePhoto, type Photo, type PhotoKey } from "@/lib/images";
import { errorAt } from "./fields";
import { searchPhotos } from "./photo-search";

export type PhotoUsage = Record<string, { owner: string; label: string }>;

function PickerDialog({
  open,
  onClose,
  onPick,
  usage,
  ownerKey,
  takenHere,
  current,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (key: PhotoKey, photo: Photo) => void;
  usage: PhotoUsage;
  ownerKey: string;
  takenHere: string[];
  current: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const results = open ? searchPhotos(query) : [];
  const currentSrc = current ? photoSrc(current) : "";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="picker-title"
      className="m-auto w-[min(72rem,94vw)] max-w-none border border-rule bg-surface p-0 text-ink backdrop:bg-ink/50"
    >
      {open ? (
        <div className="flex max-h-[88vh] flex-col">
          <div className="flex flex-wrap items-center gap-4 border-b border-rule p-4">
            <h2 id="picker-title" className="font-serif text-2xl">
              Choisir une photo
            </h2>
            <label className="relative ml-auto block w-full sm:w-80">
              <span className="sr-only">Rechercher par lieu</span>
              <Search size={16} strokeWidth={1.5} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input type="search" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Lieu : Douz, Tozeur, 杜兹…" className="field pl-9" />
            </label>
            <button type="button" onClick={onClose} aria-label="Fermer" className="inline-flex h-10 w-10 items-center justify-center hover:bg-sand">
              <X size={20} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
          <p className="px-4 pt-3 text-sm text-muted" aria-live="polite">
            {results.length} photo{results.length > 1 ? "s" : ""} · une photo ne sert qu’à un seul élément : les photos grisées sont déjà utilisées.
          </p>
          <ul className="grid flex-1 grid-cols-2 gap-4 overflow-y-auto p-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.map(({ key, photo }) => {
              const used = usage[photo.src];
              const elsewhere = Boolean((used && used.owner !== ownerKey) || (takenHere.includes(photo.src) && photo.src !== currentSrc));
              const label = used && used.owner !== ownerKey ? used.label : "Déjà choisie dans ce formulaire";
              return (
                <li key={key}>
                  <button
                    type="button"
                    disabled={elsewhere}
                    onClick={() => onPick(key, photo)}
                    className={`group block w-full text-left ${elsewhere ? "cursor-not-allowed" : ""}`}
                    aria-label={`${photo.place.fr}, ${photo.credit}${elsewhere ? ` (déjà utilisée : ${label})` : ""}`}
                  >
                    <span className={`relative block aspect-[4/3] overflow-hidden border-2 bg-rule/40 ${photo.src === currentSrc ? "border-earth" : "border-transparent"}`}>
                      <Image src={photo.src} alt="" fill sizes="(min-width:1024px) 17rem, 45vw" className={`object-cover transition ${elsewhere ? "opacity-35 grayscale" : "group-hover:scale-[1.03]"}`} />
                    </span>
                    <span className={`mt-1.5 block text-sm ${elsewhere ? "text-muted" : "text-ink"}`}>{photo.place.fr}</span>
                    <span className="block truncate text-xs text-muted">{elsewhere ? label : photo.credit}</span>
                  </button>
                </li>
              );
            })}
            {results.length === 0 ? <li className="col-span-full py-10 text-center text-muted">Aucune photo pour « {query} ».</li> : null}
          </ul>
        </div>
      ) : null}
    </dialog>
  );
}

/**
 * Photo of an element: preview, "Choisir une photo" (library gallery) and the
 * credit and alternative text filled from the library. No free typing of keys.
 */
export function ImageField({
  name,
  label,
  usage,
  ownerKey,
  onChoose,
  takenHere = [],
}: {
  name: string;
  label: string;
  usage: PhotoUsage;
  /** "<kind>:<id>" of the element being edited ("tour:new" when not saved yet). */
  ownerKey: string;
  /** Receives the picked photo: the form decides which fields to fill. */
  onChoose: (key: PhotoKey, photo: Photo) => void;
  /** src of the photos already chosen elsewhere in this form. */
  takenHere?: string[];
}) {
  const {
    control,
    formState: { errors },
  } = useFormContext();
  const value = (useWatch({ control, name }) as string | undefined) ?? "";
  const [open, setOpen] = useState(false);
  const photo = value ? resolvePhoto(value) : null;
  const src = photo?.src ?? null;
  const error = errorAt(errors, name);

  return (
    <div>
      <p className="field-label">{label}</p>
      <div className="flex flex-wrap items-start gap-5 border border-rule bg-surface p-4">
        <div className="relative aspect-[4/3] w-44 shrink-0 overflow-hidden border border-rule bg-rule/30">
          {src ? <Image src={src} alt={photo ? photo.alt.fr : ""} fill sizes="176px" className="object-cover" /> : <ImageIcon size={28} strokeWidth={1.1} aria-hidden className="absolute inset-0 m-auto text-muted" />}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          {photo ? (
            <>
              <p className="font-serif text-xl leading-tight">{photo.place.fr}</p>
              <p className="text-sm text-muted">{creditLine(photo.credit)}</p>
              <p className="text-sm text-muted">
                <span className="font-semibold text-ink">Texte alternatif (rempli automatiquement) :</span> {photo.alt.fr}
              </p>
            </>
          ) : value ? (
            <p className="text-sm text-muted">Image hors photothèque : {value}</p>
          ) : (
            <p className="text-sm text-muted">Aucune photo choisie.</p>
          )}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(true)}>
            Choisir une photo
          </button>
        </div>
      </div>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
      <PickerDialog
        open={open}
        onClose={() => setOpen(false)}
        usage={usage}
        ownerKey={ownerKey}
        takenHere={takenHere}
        current={value}
        onPick={(key, p) => {
          onChoose(key, p);
          setOpen(false);
        }}
      />
    </div>
  );
}
