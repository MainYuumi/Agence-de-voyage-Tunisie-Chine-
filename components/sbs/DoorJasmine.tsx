import type { CSSProperties } from "react";
import { DECOR, type DecorName } from "./JasminePhotos";

/**
 * The jasmine around the intro door: two climbing vines, one on each side,
 * rising from terracotta pots on the floor, up the wall and over the arch,
 * where they meet and fall in clusters. Built from the cut-out photos of
 * public/decor (flowers, buds, leaves) laid along drawn stems.
 *
 * Units: cqw of the door unit (its width is 100). The arch's outer half-circle
 * has its centre at (50, 50) and a radius of 50; the floor is at y = FLOOR.
 * Every placement is computed once at module load from fixed seeds and rounded,
 * so server and browser render the same markup.
 */

export const FRAME = { w: 448, h: 664 } as const;
const FLOOR = Math.round((FRAME.h / FRAME.w) * 10000) / 100; // 148.21

const r2 = (n: number) => Math.round(n * 100) / 100;
const DEG = 180 / Math.PI;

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

type Pt = [number, number];

/** A polyline with arc-length lookup. */
class Stem {
  readonly pts: Pt[];
  private readonly cum: number[];
  constructor(pts: Pt[]) {
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  get length() {
    return this.cum[this.cum.length - 1];
  }
  /** Point at arc length s, and the tangent's direction in degrees clockwise from "up". */
  at(s: number): { x: number; y: number; dir: number } {
    const target = Math.max(0, Math.min(this.length, s));
    let i = 1;
    while (i < this.cum.length - 1 && this.cum[i] < target) i++;
    const [ax, ay] = this.pts[i - 1];
    const [bx, by] = this.pts[i];
    const seg = this.cum[i] - this.cum[i - 1] || 1;
    const k = (target - this.cum[i - 1]) / seg;
    return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, dir: Math.atan2(bx - ax, -(by - ay)) * DEG };
  }
}

function sample(fn: (t: number) => Pt, n: number): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => fn(i / n));
}

function cubic(a: Pt, c1: Pt, c2: Pt, b: Pt): (t: number) => Pt {
  return (t) => {
    const u = 1 - t;
    return [u ** 3 * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * b[0], u ** 3 * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * b[1]];
  };
}

function quad(a: Pt, c: Pt, b: Pt): (t: number) => Pt {
  return (t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
}

/** Point on the arch at angle `deg` (0 = right springing, 90 = top, 180 = left), radius r. */
const onArch = (deg: number, r: number): Pt => [50 + r * Math.cos(deg / DEG), 50 - r * Math.sin(deg / DEG)];

type Piece = { name: DecorName; x: number; y: number; w: number; rot: number; flip: boolean; z: number };
type StemDraw = { d: string; width: number; color: string };

const FLOWERS: DecorName[] = ["star-b", "double-b", "star-a", "double-a", "double-buds", "star-b"];
const WOOD = "#5E5238";
const GREEN = "#3B5A34";

/** One side's vine (the left one; the right is built mirrored, with its own seed). */
function buildSide(seed: number, mirror: boolean) {
  const rand = rng(seed);
  const between = (a: number, b: number) => a + rand() * (b - a);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const mx = (p: Pt): Pt => (mirror ? [100 - p[0], p[1]] : p);
  const pieces: Piece[] = [];
  const stems: StemDraw[] = [];

  const toD = (pts: Pt[]) => "M" + pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L");
  const draw = (stem: Stem, width: number, color: string, from = 0, to = 1) => {
    const n = stem.pts.length - 1;
    stems.push({ d: toD(stem.pts.slice(Math.floor(from * n), Math.ceil(to * n) + 1)), width, color });
  };

  const leaf = (stem: Stem, s: number, side: number, size: [number, number]) => {
    const p = stem.at(s);
    const name: DecorName = rand() < 0.72 ? "leaf-sprig" : "leaf-tip";
    const w = between(size[0], size[1]);
    const len = (w * DECOR[name].h) / DECOR[name].w;
    const dir = p.dir + side * between(48, 82);
    // The photo's leaf points up: rotate it to `dir`, its base on the stem.
    pieces.push({
      name,
      x: p.x + Math.sin(dir / DEG) * len * 0.42,
      y: p.y - Math.cos(dir / DEG) * len * 0.42,
      w,
      rot: dir,
      flip: rand() < 0.5,
      z: 1,
    });
  };
  const flower = (x: number, y: number, size: [number, number], z = 3) =>
    pieces.push({ name: pick(FLOWERS), x, y, w: between(size[0], size[1]), rot: between(0, 360), flip: rand() < 0.5, z: z + Math.floor(rand() * 2) });
  const bud = (x: number, y: number, dir: number, size: [number, number]) =>
    pieces.push({ name: rand() < 0.55 ? "bud-pink" : "bud-white", x, y, w: between(size[0], size[1]), rot: dir + between(-35, 35), flip: rand() < 0.5, z: 2 });

  /** A cluster of flowers and buds around a point of a stem. */
  const cluster = (stem: Stem, s: number, count: number, spread: number, size: [number, number]) => {
    const p = stem.at(s);
    for (let i = 0; i < count; i++) {
      const a = between(0, Math.PI * 2);
      const d = between(0, spread);
      flower(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, size);
    }
    const out = p.dir + (rand() < 0.5 ? -90 : 90);
    bud(p.x + Math.sin(out / DEG) * spread * 1.3, p.y - Math.cos(out / DEG) * spread * 1.3, out, [size[0] * 0.42, size[1] * 0.42]);
  };

  /** Leaves on alternate sides, every `step`, from s0 to the end. */
  const leaves = (stem: Stem, step: number, size: [number, number], s0 = 0.8) => {
    let side = rand() < 0.5 ? -1 : 1;
    for (let s = s0; s < stem.length - 0.5; s += step * between(0.8, 1.2)) {
      leaf(stem, s, side, size);
      side = -side;
    }
  };

  // Main stem: out of the pot, up the wall beside the frame (with a slow wave), then over the arch past its top.
  const climb = sample((t) => {
    const wave = 3.2 * Math.sin(t * Math.PI * 2.4 + 0.6) * (1 - 0.45 * t) - 3.2 * Math.sin(0.6) * (1 - t);
    return mx([-12 + 8 * t + wave, FLOOR - 16 - (FLOOR - 16 - 50) * t]);
  }, 40);
  const arch = sample((t) => {
    const deg = 180 - 102 * t;
    return mx(onArch(deg, 54 + 1.6 * Math.sin(t * Math.PI * 3)));
  }, 52);
  const main = new Stem([...climb, ...arch.slice(1)]);
  const climbLen = new Stem(climb).length;
  draw(main, 1.25, WOOD, 0, 0.22);
  draw(main, 0.85, WOOD, 0.2, 0.5);
  draw(main, 0.55, GREEN, 0.48, 1);
  leaves(main, 3.1, [4.6, 7]);
  for (let s = 10; s < climbLen - 4; s += between(9, 12)) cluster(main, s, 2 + Math.floor(rand() * 2), 2.2, [6, 9]);
  // The crown over the arch: denser, larger flowers.
  for (let s = climbLen + 2; s < main.length - 1; s += between(5.2, 6.6)) cluster(main, s, 3, 2.6, [7, 10.5]);

  // Side tendrils rising over the wall, thinner and lighter towards their tips (the outermost only show on wide screens).
  const fork = (stem: Stem, s: number): Pt => {
    const p = stem.at(s);
    return [p.x, p.y];
  };
  const low = new Stem(sample(cubic(fork(main, climbLen * 0.08), mx([-34, 132]), mx([-58, 118]), mx([-74, 86])), 28));
  const branches = [
    new Stem(sample(cubic(fork(main, climbLen * 0.34), mx([-30, 104]), mx([-30, 74]), mx([-50, 56])), 26)),
    new Stem(sample(cubic(fork(main, climbLen + 16), mx([-14, 10]), mx([-26, 2]), mx([-38, 6])), 16)),
    low,
    new Stem(sample(cubic(fork(low, low.length * 0.72), mx([-90, 84]), mx([-104, 66]), mx([-100, 46])), 18)),
    new Stem(sample(quad(fork(low, low.length * 0.4), mx([-50, 100]), mx([-44, 90])), 8)),
  ];
  branches.forEach((b, i) => {
    draw(b, i === 2 ? 0.6 : 0.38, GREEN);
    let side = rand() < 0.5 ? -1 : 1;
    for (let s = 0.8; s < b.length - 0.5; s += 3.6 * between(0.8, 1.2)) {
      const taper = 1 - 0.4 * (s / b.length);
      leaf(b, s, side, [4 * taper, 6.2 * taper]);
      side = -side;
    }
    for (let s = 6; s < b.length - 6; s += between(10, 14)) cluster(b, s, 2, 1.8, [5.5, 8]);
    if (i !== 2) cluster(b, b.length - 1, 2, 1.4, [5, 7]);
  });

  // Clusters falling from the arch, longer on the sides, short near the top.
  (
    [
      [166, 22],
      [149, 19],
      [133, 15],
      [117, 11],
      [101, 8],
    ] as const
  ).forEach(([deg, len]) => {
    const a = mx(onArch(deg, 54));
    const end: Pt = [a[0] + between(-2, 2), a[1] + len];
    const pendant = new Stem(sample(quad(a, [a[0] + between(-3, 3), a[1] + len * 0.5], end), 10));
    draw(pendant, 0.32, GREEN);
    leaves(pendant, 3.2, [3.6, 5.4], 1.5);
    for (let s = 4; s < pendant.length - 3; s += between(4.5, 6)) {
      const p = pendant.at(s);
      flower(p.x + between(-1.2, 1.2), p.y, [5, 7]);
    }
    cluster(pendant, pendant.length, 3, 1.8, [5.5, 8]);
    bud(end[0], end[1] + 2.4, 180, [2.4, 3.2]);
  });

  // A few leaves and flowers spilling over the pot's rim.
  const rim = main.at(1.5);
  for (let i = 0; i < 3; i++) leaf(main, 0.5 + i, i % 2 ? 1 : -1, [4.4, 6]);
  flower(rim.x + (mirror ? -3 : 3), rim.y + 1.5, [5, 6.5]);

  return { pieces, stems };
}

const left = buildSide(20261129, false);
const right = buildSide(20261207, true);
const PIECES = [...left.pieces, ...right.pieces]
  .map((p) => ({ ...p, x: r2(p.x), y: r2(p.y), w: r2(p.w), rot: r2(p.rot) }))
  .sort((a, b) => a.z - b.z);
const STEMS = [...left.stems, ...right.stems];

/** Decor files the vines use (preloaded by the intro). */
export const VINE_IMAGES = [...new Set(PIECES.map((p) => p.name))].map((n) => `/decor/${n}.webp`);

/** A terracotta pot, drawn; `x` is its centre in cqw, it stands on the floor. */
function Pot({ x }: { x: number }) {
  const W = 21;
  const style: CSSProperties = { left: `${r2(x - W / 2)}cqw`, top: `${r2(FLOOR - W * 0.86)}cqw`, width: `${W}cqw`, height: `${r2(W * 0.86)}cqw` };
  return (
    <svg viewBox="0 0 100 86" className="absolute overflow-visible" style={style} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`pot-body-${x}`} x1="0" x2="1">
          <stop offset="0" stopColor="#C27548" />
          <stop offset="0.42" stopColor="#B4613A" />
          <stop offset="1" stopColor="#8A4426" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="86" rx="46" ry="5" fill="#0B3D6E" opacity="0.14" />
      <path d="M12 18 L88 18 L77 84 Q50 88 23 84 Z" fill={`url(#pot-body-${x})`} />
      <path d="M14 30 L86 30" stroke="#7A3B20" strokeOpacity="0.35" strokeWidth="1.2" />
      <rect x="4" y="4" width="92" height="15" rx="2.5" fill="#B8673F" />
      <rect x="4" y="15.5" width="92" height="3.5" rx="1.5" fill="#8A4426" opacity="0.6" />
      <ellipse cx="50" cy="5" rx="45" ry="3.4" fill="#4A3324" />
    </svg>
  );
}

/** Both vines, their pots and stems. Place inside the door unit (relative, container-sized). */
export function DoorVines() {
  return (
    <div aria-hidden className="door-vines pointer-events-none absolute inset-0 [container-type:inline-size]">
      <div className="door-vines-shadow absolute inset-0">
        <svg viewBox="-110 -20 320 190" className="absolute overflow-visible" style={{ left: "-110cqw", top: "-20cqw", width: "320cqw", height: "190cqw" }} focusable="false">
          {STEMS.map((s, i) => (
            <path key={i} d={s.d} fill="none" stroke={s.color} strokeWidth={s.width} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </svg>
        <Pot x={-12} />
        <Pot x={112} />
        {PIECES.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- hundreds of tiny decor pieces: a bare <img> keeps the HTML light
          <img
            key={i}
            src={`/decor/${p.name}.webp`}
            alt=""
            draggable={false}
            decoding="async"
            className="absolute max-w-none select-none"
            style={{ left: `${p.x}cqw`, top: `${p.y}cqw`, width: `${p.w}cqw`, transform: `translate(-50%,-50%) rotate(${p.rot}deg)${p.flip ? " scaleX(-1)" : ""}` }}
          />
        ))}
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
