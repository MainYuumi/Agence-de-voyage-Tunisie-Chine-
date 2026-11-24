const STYLES: Record<string, string> = {
  CONFIRMED: "text-ok border-ok/40",
  HANDLED: "text-ok border-ok/40",
  PENDING: "text-earth-deep border-earth/40",
  NEW: "text-sea border-sea/40",
  CANCELLED: "text-muted border-rule line-through decoration-1",
};

/** Small rectangular status label with a fine border (no pill). */
export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={`inline-block border px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] ${STYLES[status] ?? "border-rule text-muted"}`}>
      {label}
    </span>
  );
}
