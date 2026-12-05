/**
 * Shown while an account page loads (they read the signed-in visitor's data, so they are rendered per
 * request). Only here: a `loading.tsx` higher up would stream every page, and a streamed page can no
 * longer answer 404 (see CLAUDE.md). The account's own pages never do.
 */
export default function AccountLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-4" aria-busy="true">
      <span className="sr-only">…</span>
      <div className="h-8 w-1/3 animate-pulse bg-rule/40" />
      <div className="h-24 w-full animate-pulse bg-rule/30" />
      <div className="h-24 w-full animate-pulse bg-rule/30" />
    </div>
  );
}
