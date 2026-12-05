import Image from "next/image";
import type { CSSProperties } from "react";
import { COMPOSITES } from "./composites.generated";

/**
 * Photographed jasmine, cut out (rembg) and saved as transparent WebP in
 * public/decor (sources and licences: docs/credits.md). Every piece is
 * decorative: empty alt, hidden from assistive technology.
 *
 * No randomness at render time: every placement below is computed once at
 * module load from a fixed seed and rounded, so server and browser agree.
 */
export const DECOR = {
  "star-a": { w: 247, h: 360 },
  "star-b": { w: 350, h: 360 },
  "double-a": { w: 271, h: 360 },
  "double-b": { w: 360, h: 247 },
  "double-buds": { w: 244, h: 360 },
  "bud-white": { w: 260, h: 195 },
  "bud-pink": { w: 173, h: 300 },
  "leaf-sprig": { w: 251, h: 440 },
  "leaf-tip": { w: 197, h: 196 },
  "sprig-pink": { w: 560, h: 431 },
  "machmoum-1": { w: 405, h: 720 },
  "machmoum-2": { w: 574, h: 640 },
  mark: { w: 109, h: 112 },
} as const;
export type DecorName = keyof typeof DECOR;

type Loading = "eager" | "lazy";

/** One cut-out photo. Size it with `className` / `style` (width; height follows). */
export function Decor({ name, className = "", style, loading = "lazy" }: { name: DecorName; className?: string; style?: CSSProperties; loading?: Loading }) {
  const { w, h } = DECOR[name];
  return (
    <Image
      src={`/decor/${name}.webp`}
      width={w}
      height={h}
      alt=""
      aria-hidden
      unoptimized
      draggable={false}
      loading={loading}
      decoding="async"
      className={`pointer-events-none select-none ${className}`}
      style={{ height: "auto", ...style }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Placement helpers                                                    */
/* ------------------------------------------------------------------ */

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Small deterministic PRNG (mulberry32). */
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

export type Piece = {
  key: string;
  name: DecorName;
  left: string;
  top: string;
  width: string;
  rotate: number;
  flip: boolean;
  z: number;
  sway?: { delay: number; duration: number };
};

const FLOWERS: DecorName[] = ["star-b", "double-b", "star-a", "double-a", "double-buds"];

/* ------------------------------------------------------------------ */
/* Wreath around an arched frame                                        */
/* ------------------------------------------------------------------ */

/**
 * A point on the outline of an arch whose half-circle top has a diameter
 * equal to the frame width. Units: cqw of the frame (x, and y on the arch);
 * the straight sides and the base are placed in % of the frame height, since
 * that height changes with the viewport.
 *   segment "arc":  t in [0, 1] from the left springing to the right one
 *   segment "left" / "right": t in [0, 1] from the springing down to the base
 *   segment "base": t in [0, 1] from left to right
 * Returns CSS left/top for a point pushed `out` cqw along the outward normal,
 * and that normal's angle (0 = up, clockwise, degrees).
 */
function onArch(segment: "arc" | "left" | "right" | "base", t: number, out: number): { left: string; top: string; normal: number } {
  if (segment === "arc") {
    const theta = Math.PI * (1 - t); // 180° (left) -> 0° (right), through the top
    const nx = Math.cos(theta);
    const ny = -Math.sin(theta);
    return {
      left: `${r2(50 + (50 + out) * nx)}cqw`,
      top: `${r2(50 + (50 + out) * ny)}cqw`,
      normal: r2(90 - (theta * 180) / Math.PI),
    };
  }
  if (segment === "base") {
    return { left: `${r2(t * 100)}cqw`, top: `calc(100% + ${r2(out)}cqw)`, normal: 180 };
  }
  const x = segment === "left" ? -out : 100 + out;
  return {
    left: `${r2(x)}cqw`,
    top: `calc(50cqw + (100% - 50cqw) * ${r2(t)})`,
    normal: segment === "left" ? -90 : 90,
  };
}

function buildWreath(): Piece[] {
  const rand = rng(20260611);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const between = (a: number, b: number) => a + rand() * (b - a);
  const pieces: Piece[] = [];
  let n = 0;

  const add = (segment: Parameters<typeof onArch>[0], t: number, kind: "flower" | "leaf" | "bud", size: [number, number]) => {
    const out = kind === "flower" ? between(-1.6, 1.8) : kind === "leaf" ? between(3, 5.5) : between(4, 6.5);
    const p = onArch(segment, t, out);
    const name: DecorName = kind === "flower" ? pick(FLOWERS) : kind === "leaf" ? (rand() < 0.7 ? "leaf-sprig" : "leaf-tip") : rand() < 0.6 ? "bud-pink" : "bud-white";
    // Leaves and buds point outwards (their tip is up / down in the photo), with some play.
    const rotate =
      kind === "flower" ? between(0, 360) : kind === "leaf" ? p.normal + between(-38, 38) : p.normal + 180 + between(-30, 30);
    pieces.push({
      key: `w${n++}`,
      name,
      left: p.left,
      top: p.top,
      width: `${r2(between(size[0], size[1]))}cqw`,
      rotate: r2(rotate),
      flip: rand() < 0.5,
      z: kind === "leaf" ? 1 : kind === "bud" ? 2 : 3 + Math.floor(rand() * 3),
    });
  };

  // Half-circle top: the densest part of the garland.
  const ARC = 22;
  for (let i = 0; i <= ARC; i++) {
    const t = i / ARC;
    add("arc", t, "flower", [10, 14]);
    if (i % 2 === 1) add("arc", t + between(-0.012, 0.012), "leaf", [8, 12]);
    if (i % 3 === 0 && i > 0 && i < ARC) add("arc", t + 0.02, "bud", [4, 6]);
  }
  // Straight sides.
  const SIDE = 9;
  for (const segment of ["left", "right"] as const) {
    for (let j = 1; j <= SIDE; j++) {
      const t = j / (SIDE + 0.6);
      add(segment, t, "flower", [9, 13]);
      if (j % 2 === 0) add(segment, t - 0.04, "leaf", [8, 11]);
      if (j % 3 === 1) add(segment, t + 0.05, "bud", [4, 5.5]);
    }
  }
  // Base, corner to corner.
  const BASE = 9;
  for (let j = 0; j <= BASE; j++) {
    const t = j / BASE;
    add("base", t, "flower", [9, 12]);
    if (j % 2 === 1) add("base", t + 0.04, "leaf", [7, 10]);
  }
  // Buds at the garland's ends, where it is tied at the bottom corners.
  for (const [segment, t] of [
    ["base", 0.02],
    ["base", 0.98],
    ["left", 0.97],
    ["right", 0.97],
  ] as const) {
    add(segment, t, "bud", [5, 6.5]);
    add(segment, t, "bud", [4, 5.5]);
  }

  // A few flowers sway, spread around the arch.
  const flowers = pieces.filter((p) => p.z >= 3);
  [2, 7, 12, 17, 26, 33].forEach((idx, k) => {
    const p = flowers[idx];
    if (p) p.sway = { delay: r2(-k * 1.7), duration: r2(8 + (k % 3) * 1.5) };
  });

  return pieces.sort((a, b) => a.z - b.z);
}

export const WREATH = buildWreath();

/** Which part of the garland a piece belongs to (read back from where it was placed). */
export function wreathSegment(p: Piece): "arc" | "side" | "base" {
  if (p.top.startsWith("calc(100% +")) return "base";
  if (p.top.startsWith("calc(50cqw +")) return "side";
  return "arc";
}

function PieceImg({ piece, loading }: { piece: Piece; loading: Loading }) {
  const transform = `translate(-50%, -50%) rotate(${piece.rotate}deg)${piece.flip ? " scaleX(-1)" : ""}`;
  if (!piece.sway) {
    return <Decor name={piece.name} loading={loading} className="absolute max-w-none" style={{ left: piece.left, top: piece.top, width: piece.width, transform }} />;
  }
  return (
    <span className="decor-shadow absolute block" style={{ left: piece.left, top: piece.top, width: piece.width, transform }}>
      <span
        className="jasmine-sway block"
        style={{ "--sway-delay": `${piece.sway.delay}s`, "--sway-duration": `${piece.sway.duration}s`, "--sway-origin": "50% 50%" } as CSSProperties}
      >
        <Decor name={piece.name} loading={loading} className="block w-full max-w-none" />
      </span>
    </span>
  );
}

/**
 * A dense jasmine garland on the outline of an arched frame (half-circle top,
 * straight sides, flat base). Place it inside the frame's box, which must be
 * `relative`. The frame's width sets the flowers' size (container units).
 */
export function JasmineWreath({ loading = "lazy", className = "" }: { loading?: Loading; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 [container-type:inline-size] ${className}`}>
      <div className="decor-shadow absolute inset-0 will-change-transform">
        {/* The half-circle top and the base are two pre-composed pictures (scripts/compose-decor.ts). */}
        <WreathPicture part="arc" loading={loading} />
        {WREATH.filter((p) => !p.sway && wreathSegment(p) === "side").map((p) => (
          <PieceImg key={p.key} piece={p} loading={loading} />
        ))}
        <WreathPicture part="base" loading={loading} />
      </div>
      {WREATH.filter((p) => p.sway).map((p) => (
        <PieceImg key={p.key} piece={p} loading={loading} />
      ))}
    </div>
  );
}

/** One composed part of the garland, placed in cqw of the frame (the base hangs from the frame's bottom edge). */
function WreathPicture({ part, loading }: { part: "arc" | "base"; loading: Loading }) {
  const { region, sizes } = part === "arc" ? COMPOSITES.wreath_arc : COMPOSITES.wreath_base;
  // The frame is at most ~600 px wide on a desktop, ~280 px on a phone.
  const shown = (px: number) => `${Math.round((region.width / 100) * px)}px`;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-composed decor, two fixed sizes
    <img
      src={`/decor/composite/wreath-${part}-l.webp`}
      srcSet={`/decor/composite/wreath-${part}-s.webp ${sizes.s.w}w, /decor/composite/wreath-${part}-l.webp ${sizes.l.w}w`}
      sizes={`(min-width: 1024px) ${shown(600)}, ${shown(280)}`}
      width={sizes.l.w}
      height={sizes.l.h}
      alt=""
      draggable={false}
      loading={loading}
      decoding="async"
      className="pointer-events-none absolute max-w-none select-none"
      style={{
        left: `${region.left}cqw`,
        top: part === "arc" ? `${region.top}cqw` : `calc(100% + ${Math.round((region.top - 100) * 100) / 100}cqw)`,
        width: `${region.width}cqw`,
        height: "auto",
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Small sprays                                                         */
/* ------------------------------------------------------------------ */

type Spot = [name: DecorName, x: number, y: number, width: number, rotate: number, sway?: boolean];

/** Hand-placed sprays, in % of a square box. Leaves first (they sit behind). */
const SPRAYS: Record<"a" | "b", Spot[]> = {
  a: [
    ["leaf-sprig", 34, 52, 40, -42],
    ["leaf-tip", 72, 34, 24, 58],
    ["leaf-sprig", 60, 70, 30, 130],
    ["bud-pink", 82, 74, 12, -48],
    ["bud-white", 16, 76, 15, 28],
    ["double-b", 62, 52, 30, 14],
    ["star-b", 32, 28, 34, -8, true],
    ["bud-pink", 50, 12, 11, 160],
  ],
  b: [
    ["leaf-sprig", 50, 46, 38, 24],
    ["leaf-tip", 22, 66, 24, -70],
    ["sprig-pink", 70, 70, 44, 10],
    ["star-a", 38, 34, 28, 30, true],
    ["double-a", 64, 40, 26, -20],
    ["bud-white", 26, 18, 14, -30],
  ],
};

/** A light spray of jasmine (leaves, two or three flowers, buds) for corners and edges. */
export function JasmineSpray({ variant = "a", flip = false, loading = "lazy", className = "" }: { variant?: "a" | "b"; flip?: boolean; loading?: Loading; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none aspect-square ${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} ${flip ? "-scale-x-100" : ""} ${className}`}>
      <div className="decor-shadow absolute inset-0">
        {SPRAYS[variant].map(([name, x, y, width, rotate, sway], i) => {
          const style: CSSProperties = { left: `${x}%`, top: `${y}%`, width: `${width}%`, transform: `translate(-50%, -50%) rotate(${rotate}deg)` };
          return sway ? (
            <span key={i} className="absolute block" style={style}>
              <span className="jasmine-sway block" style={{ "--sway-delay": `${-i * 1.3}s` } as CSSProperties}>
                <Decor name={name} loading={loading} className="block w-full max-w-none" />
              </span>
            </span>
          ) : (
            <Decor key={i} name={name} loading={loading} className="absolute max-w-none" style={style} />
          );
        })}
      </div>
    </div>
  );
}

/** One delicate jasmine flower, as an accent at the end of a title. */
export function JasmineAccent({ loading = "lazy", className = "" }: { loading?: Loading; className?: string }) {
  return (
    <span aria-hidden className={`decor-shadow pointer-events-none inline-block align-top ${className}`}>
      <span className="jasmine-sway block" style={{ "--sway-origin": "50% 50%" } as CSSProperties}>
        <Decor name="star-b" loading={loading} className="block w-full" />
      </span>
    </span>
  );
}

/** A quiet separator: a thin blue rule, a machmoum laid down, the rule again. */
export function MachmoumDivider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none flex items-center justify-center gap-5 ${className}`}>
      <span className="h-px w-16 bg-blue/35 md:w-28" />
      <span className="decor-shadow relative block h-14 w-24 md:h-16 md:w-28">
        <Decor name="machmoum-2" className="absolute left-1/2 top-1/2 w-[62%] max-w-none -translate-x-1/2 -translate-y-1/2 -rotate-[48deg]" />
      </span>
      <span className="h-px w-16 bg-blue/35 md:w-28" />
    </div>
  );
}
