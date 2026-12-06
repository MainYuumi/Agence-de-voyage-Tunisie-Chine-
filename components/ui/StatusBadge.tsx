const STYLES: Record<string, string> = {
  CONFIRMED: "bg-[#DCF3E4] text-[#14532D] border-[#14532D]/30",
  HANDLED: "bg-[#DCF3E4] text-[#14532D] border-[#14532D]/30",
  PENDING: "bg-[#FCEBC8] text-[#6B4300] border-[#6B4300]/30",
  NEW: "bg-[#D9EAFA] text-[#0B3D6E] border-[#0B3D6E]/30",
  CANCELLED: "bg-[#F8DADA] text-[#8A1C1C] border-[#8A1C1C]/30",
};

/** Status pill: green confirmed / handled, amber pending, blue new, red cancelled (dark text on a tint, AA). */
export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.1em] ${STYLES[status] ?? "border-rule bg-surface text-muted"}`}>
      {label}
    </span>
  );
}
