"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Eye, Save, Trash2, X } from "lucide-react";
import { LangTabs, useLangStatus } from "./lang";

/**
 * Ctrl/Cmd+S saves, and leaving with unsaved changes asks first: closing the
 * tab or reloading (beforeunload) and clicking an internal link.
 */
export function useEditorShortcuts({ dirty, onSave }: { dirty: boolean; onSave: () => void }) {
  const saveRef = useRef(onSave);
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    saveRef.current = onSave;
    dirtyRef.current = dirty;
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    const unload = (e: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    const click = (e: MouseEvent) => {
      if (!dirtyRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || (url.pathname === window.location.pathname && url.search === window.location.search)) return;
      if (!window.confirm("Des modifications ne sont pas enregistrées. Quitter cette page sans enregistrer ?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", key);
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, []);
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className="m-auto w-[min(56rem,94vw)] max-w-none border border-rule bg-surface p-0 text-ink backdrop:bg-ink/50"
    >
      {open ? children : null}
    </dialog>
  );
}

export function PreviewDialog({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <Modal open={open} onClose={onClose} title="Aperçu">
      <div className="flex max-h-[88vh] flex-col">
        <div className="flex items-center justify-between border-b border-rule p-4">
          <p className="caption">Aperçu</p>
          <button type="button" onClick={onClose} aria-label="Fermer l’aperçu" className="inline-flex h-10 w-10 items-center justify-center hover:bg-sand">
            <X size={20} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto p-6 md:p-10">{children}</div>
      </div>
    </Modal>
  );
}

export function ConfirmDelete({ open, name, error, pending, onCancel, onConfirm }: { open: boolean; name: string; error: string | null; pending: boolean; onCancel: () => void; onConfirm: () => void }) {
  return (
    <Modal open={open} onClose={onCancel} title="Confirmer la suppression">
      <div className="max-w-lg space-y-5 p-6">
        <h2 className="font-serif text-2xl">Supprimer « {name || "cet élément"} » ?</h2>
        <p className="text-muted">Cette action est définitive : le contenu disparaît du site et ne peut pas être récupéré.</p>
        {error ? (
          <p role="alert" className="text-danger">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" className="btn btn-outline" onClick={onCancel} autoFocus>
            Annuler
          </button>
          <button type="button" className="btn bg-danger text-surface hover:bg-danger/90" disabled={pending} onClick={onConfirm}>
            {pending ? "Suppression…" : "Supprimer définitivement"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Sticky bar at the top of the form (it sits in the page flow, so it never covers content;
 * `scroll-padding-top` on the admin <html> keeps focused fields clear of it).
 */
export function EditorBar({
  published,
  onPublishedChange,
  dirty,
  saving,
  message,
  error,
  canDelete,
  onPreview,
  onSave,
  onDelete,
}: {
  published: boolean;
  onPublishedChange: (next: boolean) => void;
  dirty: boolean;
  saving: boolean;
  message: string | null;
  error: string | null;
  canDelete: boolean;
  onPreview: () => void;
  onSave: () => void;
  onDelete: () => void;
}) {
  const status = useLangStatus();
  const incomplete = (["Zh", "Fr", "En"] as const).filter((l) => !status[l].complete);
  const [statusId] = useState(() => "editor-status");
  return (
    <div className="sticky top-0 z-30 -mx-5 border-b border-rule bg-sand/95 px-5 py-3 backdrop-blur-none md:-mx-10 md:px-10">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="font-semibold">Statut</span>
          <select
            className="field !min-h-10 !w-auto !py-1.5"
            value={published ? "published" : "draft"}
            onChange={(e) => onPublishedChange(e.target.value === "published")}
          >
            <option value="draft">Brouillon</option>
            <option value="published" disabled={incomplete.length > 0 && !published}>
              Publié{incomplete.length > 0 && !published ? " (une langue est vide)" : ""}
            </option>
          </select>
        </label>
        <p id={statusId} aria-live="polite" className="min-w-0 flex-1 text-sm">
          {error ? (
            <span className="text-danger">{error}</span>
          ) : dirty ? (
            <span className="inline-flex items-center gap-2 text-ink">
              <span aria-hidden className="h-2 w-2 rounded-full bg-ceramic" /> Modifications non enregistrées
            </span>
          ) : message ? (
            <span className="text-ok">{message}</span>
          ) : null}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-outline btn-sm" onClick={onPreview}>
            <Eye size={15} strokeWidth={1.5} aria-hidden /> Aperçu
          </button>
          {canDelete ? (
            <button type="button" className="btn btn-outline btn-sm !border-danger !text-danger" onClick={onDelete}>
              <Trash2 size={15} strokeWidth={1.5} aria-hidden /> Supprimer
            </button>
          ) : null}
          <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={onSave} title="Ctrl+S">
            <Save size={15} strokeWidth={1.5} aria-hidden /> {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </div>
      {published && incomplete.length > 0 ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          Publication bloquée : {incomplete.map((l) => ({ Zh: "中文", Fr: "FR", En: "EN" })[l]).join(", ")} incomplet. Complétez ou repassez en brouillon.
        </p>
      ) : null}
      <div className="mt-3">
        <LangTabs />
      </div>
    </div>
  );
}
