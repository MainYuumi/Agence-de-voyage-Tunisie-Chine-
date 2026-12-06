/** Where a booking stands: request, confirmed, travelling, completed. A cancelled booking has no timeline. */
export function BookingTimeline({ current, labels, label }: { current: 0 | 1 | 2 | 3; labels: [string, string, string, string]; label: string }) {
  return (
    <ol aria-label={label} className="grid grid-cols-4">
      {labels.map((text, i) => {
        const reached = i <= current;
        return (
          <li key={text} aria-current={i === current ? "step" : undefined} className="relative flex flex-col items-center text-center">
            {i > 0 ? <span aria-hidden className={`absolute right-1/2 top-[0.6rem] h-px w-full ${i <= current ? "bg-blue-deep" : "bg-rule"}`} /> : null}
            <span
              aria-hidden
              className={`relative z-10 h-[1.2rem] w-[1.2rem] rounded-full border-2 ${i === current ? "border-blue-deep bg-surface ring-4 ring-blue/25" : reached ? "border-blue-deep bg-blue-deep" : "border-rule bg-surface"}`}
            />
            <span className={`mt-2 text-xs leading-tight ${reached ? "text-ink" : "text-muted"} ${i === current ? "font-semibold" : ""}`}>{text}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Index of the current step from the booking's status and dates (days until the start and the end, from `daysUntil`). */
export function bookingStep(status: string, untilStart: number, untilEnd: number): 0 | 1 | 2 | 3 | null {
  if (status === "CANCELLED") return null;
  if (status === "PENDING") return 0;
  if (untilStart > 0) return 1;
  return untilEnd >= 0 ? 2 : 3;
}
