import type { CSSProperties } from "react";
import type { DecorName } from "./JasminePhotos";
import { COMPOSITES } from "./composites.generated";

/** Size of the door unit (frame included) in the drawing's own units; its shape never changes. */
export const FRAME = { w: 448, h: 664 } as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The two climbing jasmines of the door, as one picture (two sizes: phone and desktop). It is the
 * drawing of DoorJasmine.tsx, composed by scripts/compose-decor.ts. Place inside the door unit
 * (relative, container-sized); the picture overflows it on both sides, like the vines did.
 */
export function DoorVinesImage() {
  const { region, sizes } = COMPOSITES.door_vines;
  // The picture is `region.width` cqw wide; the unit's width is 0.6747 x the door's height (CSS: --door-h).
  const k = (region.width / 100) * (FRAME.w / FRAME.h);
  const sizesAttr = `(min-width: 768px) min(${r2(76 * k)}svh, ${r2(130 * k)}vw), min(${r2(70 * k)}svh, ${r2(114 * k)}vw)`;
  return (
    <div aria-hidden className="door-vines pointer-events-none absolute inset-0 [container-type:inline-size]">
      <div className="door-vines-shadow absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-composed decor, two fixed sizes */}
        <img
          src="/decor/composite/door-vines-l.webp"
          srcSet={`/decor/composite/door-vines-s.webp ${sizes.s.w}w, /decor/composite/door-vines-l.webp ${sizes.l.w}w`}
          sizes={sizesAttr}
          width={sizes.l.w}
          height={sizes.l.h}
          alt=""
          draggable={false}
          decoding="async"
          fetchPriority="low"
          className="absolute max-w-none select-none"
          style={{ left: `${region.left}cqw`, top: `${region.top}cqw`, width: `${region.width}cqw`, height: "auto" }}
        />
      </div>
    </div>
  );
}

/** Jasmine flowers falling very slowly across the wall. Positions in % of the screen. */
const PETALS = (() => {
  const rand = rng(77);
  const names: DecorName[] = ["star-b", "star-a", "bud-white", "double-a", "star-b"];
  return [6, 15, 24, 33, 64, 73, 82, 91, 47].map((left, i) => ({
    name: names[i % names.length],
    left,
    size: r2(14 + rand() * 12),
    fall: r2(15 + rand() * 9),
    drift: r2(5 + rand() * 3),
    delay: r2(-rand() * 20),
    dx: Math.round(18 + rand() * 26),
  }));
})();

export function FallingPetals() {
  return (
    <div aria-hidden className="door-petals pointer-events-none absolute inset-0">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="door-petal absolute top-0 block"
          style={{ left: `${p.left}%`, width: p.size, "--fall": `${p.fall}s`, "--drift": `${p.drift}s`, "--delay": `${p.delay}s`, "--dx": `${p.dx}px` } as CSSProperties}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- decor piece */}
          <img src={`/decor/${p.name}.webp`} alt="" draggable={false} decoding="async" className="door-petal-drift block w-full max-w-none select-none" />
        </span>
      ))}
    </div>
  );
}
