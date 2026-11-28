import { JasmineSpray } from "./JasminePhotos";

/** Small five-petal blue flowers (plumbago), a scatter of three. Decorative. */
function BlueFlowers({ className = "" }: { className?: string }) {
  const flowers: [number, number, number, number][] = [
    [14, 16, 9, 10],
    [36, 10, 7, 40],
    [28, 34, 6, 22],
  ];
  return (
    <svg viewBox="0 0 50 46" className={className} aria-hidden focusable="false">
      {flowers.map(([x, y, r, rot]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rot})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-r * 0.55} rx={r * 0.36} ry={r * 0.55} fill="#6FB3E8" stroke="#0F5BA7" strokeWidth={0.5} transform={`rotate(${a})`} />
          ))}
          <circle r={r * 0.16} fill="#0B3D6E" />
        </g>
      ))}
    </svg>
  );
}

/** Position, and mirroring so the spray always leans out of its corner. */
const CORNERS = {
  tl: { box: "-left-6 -top-8", flip: false },
  tr: { box: "-right-6 -top-8", flip: true },
  bl: { box: "-left-6 -bottom-8", flip: false },
  br: { box: "-right-6 -bottom-8", flip: true },
} as const;

/**
 * A light spray of photographed jasmine and a few small blue flowers tucked
 * into a corner of a section. The parent must be `relative`; place it behind
 * the content.
 */
export function CornerSprig({ corner, variant = "a", className = "" }: { corner: keyof typeof CORNERS; variant?: "a" | "b"; className?: string }) {
  const { box, flip } = CORNERS[corner];
  return (
    <div aria-hidden className={`pointer-events-none absolute w-32 md:w-44 ${box} ${className}`}>
      <JasmineSpray variant={variant} flip={flip} className="w-full" />
      <BlueFlowers className={`absolute top-[58%] w-9 md:w-12 ${flip ? "left-[18%]" : "right-[18%]"}`} />
    </div>
  );
}
