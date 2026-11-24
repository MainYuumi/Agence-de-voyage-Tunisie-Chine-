import type { CSSProperties, ReactNode } from "react";
import { Jasmine, JasmineArcHalf } from "./Jasmine";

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

/** Position, and mirroring so the stem always starts in the corner. */
const CORNERS = {
  tl: "left-0 top-0",
  tr: "right-0 top-0 -scale-x-100",
  bl: "left-0 bottom-0 -scale-y-100",
  br: "right-0 bottom-0 -scale-100",
} as const;

/**
 * A light sprig of jasmine and a few small blue flowers tucked into a corner
 * of a section. The parent must be `relative`; place it behind the content.
 */
export function CornerSprig({ corner, seed = 3, className = "" }: { corner: keyof typeof CORNERS; seed?: number; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute w-36 md:w-52 ${CORNERS[corner]} ${className}`}>
      <Jasmine seed={seed} sprays={4} className="w-full" />
      <BlueFlowers className="absolute left-[58%] top-[52%] w-10 md:w-14" />
    </div>
  );
}

/**
 * Two bouquets of jasmine framing a title as an arch above it: each half has
 * its bouquet at the base and rises towards the keystone. The halves sway very
 * slowly from their base (CSS, transform only), still under reduced motion.
 */
export function JasmineFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <div aria-hidden className="pointer-events-none mt-5 flex w-full max-w-[22rem] sm:max-w-[30rem] lg:max-w-[34rem]">
        <div className="jasmine-sway w-1/2" style={{ "--sway-origin": "5% 95%" } as CSSProperties}>
          <JasmineArcHalf seed={17} className="block w-full" />
        </div>
        <div className="jasmine-sway jasmine-sway-late w-1/2" style={{ "--sway-origin": "95% 95%" } as CSSProperties}>
          <JasmineArcHalf seed={29} flip className="block w-full" />
        </div>
      </div>
      {children}
    </div>
  );
}
