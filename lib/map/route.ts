import { MAP_SHAPES, MAP_SIZE } from "./tunisia-shapes.generated";

/**
 * Routes drawn on the stylised map. A leg between two stages is a soft curve that stays on land: the outlines are
 * rasterised once into a coarse land mask, a shortest path is searched on it (A*, kept away from the coast), pulled
 * straight where the way is clear, then smoothed into Bézier curves. A curve that would still touch the sea is
 * replaced by the straight-line polyline of the safe path. Pure and free of the DOM, so the tests can run it.
 */

export type XY = { x: number; y: number };

const CELL = 3;
const W = Math.ceil(MAP_SIZE.width / CELL);
const H = Math.ceil(MAP_SIZE.height / CELL);

type Mask = { land: Uint8Array; sea: Float32Array };
let cached: Mask | null = null;

function rings(d: string): XY[][] {
  return d
    .split("M")
    .filter(Boolean)
    .map((part) =>
      part
        .replace("Z", "")
        .split("L")
        .map((pair) => {
          const [x, y] = pair.trim().split(/\s+/).map(Number);
          return { x, y };
        }),
    );
}

/** Land mask (one cell = 3 units, about 3 km), with each cell's distance to the sea, in cells. */
export function landMask(): Mask {
  if (cached) return cached;
  const land = new Uint8Array(W * H);
  for (const shape of MAP_SHAPES) {
    for (const ring of rings(shape.d)) {
      for (let row = 0; row < H; row++) {
        const y = (row + 0.5) * CELL;
        const xs: number[] = [];
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i];
          const b = ring[(i + 1) % ring.length];
          if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) xs.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x));
        }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const from = Math.max(0, Math.ceil(xs[k] / CELL - 0.5));
          const to = Math.min(W - 1, Math.floor(xs[k + 1] / CELL - 0.5));
          for (let col = from; col <= to; col++) land[row * W + col] = 1;
        }
      }
    }
  }
  // Close the narrow straits that a causeway crosses (Djerba), without joining real islands to the mainland.
  const closed = new Uint8Array(land);
  for (let row = 1; row < H - 1; row++) {
    for (let col = 1; col < W - 1; col++) {
      if (land[row * W + col]) continue;
      const n = land[(row - 1) * W + col] + land[(row + 1) * W + col];
      const e = land[row * W + col - 1] + land[row * W + col + 1];
      if (n === 2 || e === 2) closed[row * W + col] = 1;
    }
  }
  // Distance to the sea (chamfer, two passes).
  const sea = new Float32Array(W * H);
  for (let i = 0; i < sea.length; i++) sea[i] = closed[i] ? 99 : 0;
  const at = (c: number, r: number) => (c < 0 || r < 0 || c >= W || r >= H ? 0 : sea[r * W + c]);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (sea[r * W + c]) sea[r * W + c] = Math.min(sea[r * W + c], at(c - 1, r) + 1, at(c, r - 1) + 1, at(c - 1, r - 1) + 1.4, at(c + 1, r - 1) + 1.4);
  for (let r = H - 1; r >= 0; r--) for (let c = W - 1; c >= 0; c--) if (sea[r * W + c]) sea[r * W + c] = Math.min(sea[r * W + c], at(c + 1, r) + 1, at(c, r + 1) + 1, at(c + 1, r + 1) + 1.4, at(c - 1, r + 1) + 1.4);
  cached = { land: closed, sea };
  return cached;
}

export function isLand(p: XY): boolean {
  const c = Math.floor(p.x / CELL);
  const r = Math.floor(p.y / CELL);
  return c >= 0 && r >= 0 && c < W && r < H && landMask().land[r * W + c] === 1;
}

/** Nearest land point (a stage given a few kilometres off the coast is pulled back onto the map). */
export function snapToLand(p: XY, maxCells = 6): XY | null {
  if (isLand(p)) return p;
  const c0 = Math.floor(p.x / CELL);
  const r0 = Math.floor(p.y / CELL);
  let best: XY | null = null;
  let bestD = Infinity;
  for (let dr = -maxCells; dr <= maxCells; dr++) {
    for (let dc = -maxCells; dc <= maxCells; dc++) {
      const c = c0 + dc;
      const r = r0 + dr;
      if (c < 0 || r < 0 || c >= W || r >= H || !landMask().land[r * W + c]) continue;
      const d = dc * dc + dr * dr;
      if (d < bestD) {
        bestD = d;
        best = { x: (c + 0.5) * CELL, y: (r + 0.5) * CELL };
      }
    }
  }
  return best;
}

function clear(a: XY, b: XY): boolean {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 1.5);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isLand({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })) return false;
  }
  return true;
}

/** Cells of the shortest land path, or null when the two points are not connected by land. */
function search(from: XY, to: XY): XY[] | null {
  const { land, sea } = landMask();
  const start = Math.floor(from.y / CELL) * W + Math.floor(from.x / CELL);
  const goal = Math.floor(to.y / CELL) * W + Math.floor(to.x / CELL);
  const g = new Float32Array(W * H).fill(Infinity);
  const prev = new Int32Array(W * H).fill(-1);
  const open: { i: number; f: number }[] = [{ i: start, f: 0 }];
  g[start] = 0;
  const gc = goal % W;
  const gr = Math.floor(goal / W);
  const done = new Uint8Array(W * H);
  while (open.length) {
    let k = 0;
    for (let j = 1; j < open.length; j++) if (open[j].f < open[k].f) k = j;
    const { i } = open.splice(k, 1)[0];
    if (done[i]) continue;
    done[i] = 1;
    if (i === goal) break;
    const c = i % W;
    const r = Math.floor(i / W);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dc && !dr) continue;
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= W || nr >= H) continue;
        const n = nr * W + nc;
        if (!land[n] || done[n]) continue;
        // Cost: the step, plus a penalty close to the coast so the curve stays inland.
        const cost = (dc && dr ? 1.414 : 1) * (1 + 3 / (1 + sea[n]));
        const next = g[i] + cost;
        if (next < g[n]) {
          g[n] = next;
          prev[n] = i;
          open.push({ i: n, f: next + Math.hypot(nc - gc, nr - gr) });
        }
      }
    }
  }
  if (prev[goal] === -1 && goal !== start) return null;
  const path: XY[] = [];
  for (let i = goal; i !== -1; i = prev[i]) path.push({ x: (i % W + 0.5) * CELL, y: (Math.floor(i / W) + 0.5) * CELL });
  return path.reverse();
}

/** Keeps the fewest points of a path such that each stretch between two kept points is clear of the sea. */
function pull(path: XY[]): XY[] {
  const out = [path[0]];
  let i = 0;
  while (i < path.length - 1) {
    let j = path.length - 1;
    while (j > i + 1 && !clear(path[i], path[j])) j--;
    out.push(path[j]);
    i = j;
  }
  return out;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Catmull-Rom through the points, as cubic Bézier segments. */
function smooth(points: XY[], tension = 0.5): { d: string; samples: XY[] } {
  const p = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  let d = `M${r1(points[0].x)} ${r1(points[0].y)}`;
  const samples: XY[] = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = p(i - 1);
    const p1 = p(i);
    const p2 = p(i + 1);
    const p3 = p(i + 2);
    const c1 = { x: p1.x + ((p2.x - p0.x) * tension) / 3, y: p1.y + ((p2.y - p0.y) * tension) / 3 };
    const c2 = { x: p2.x - ((p3.x - p1.x) * tension) / 3, y: p2.y - ((p3.y - p1.y) * tension) / 3 };
    d += `C${r1(c1.x)} ${r1(c1.y)} ${r1(c2.x)} ${r1(c2.y)} ${r1(p2.x)} ${r1(p2.y)}`;
    for (let s = 1; s <= 12; s++) {
      const t = s / 12;
      const u = 1 - t;
      samples.push({
        x: u * u * u * p1.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p2.x,
        y: u * u * u * p1.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p2.y,
      });
    }
  }
  return { d, samples };
}

export type Leg = { d: string; samples: XY[] };

/**
 * A soft curve from `a` to `b` that never leaves the land, or null when there is no way by land (an island such as
 * Kerkennah): the caller then draws no line for that leg.
 */
export function routeLeg(a: XY, b: XY): Leg | null {
  const from = snapToLand(a);
  const to = snapToLand(b);
  if (!from || !to) return null;
  if (Math.hypot(from.x - to.x, from.y - to.y) < 1) return { d: `M${r1(a.x)} ${r1(a.y)}L${r1(b.x)} ${r1(b.y)}`, samples: [a, b] };
  const path = search(from, to);
  if (!path) return null;
  // Real stage positions at both ends; the cells in between come from the search.
  const kept = pull(path);
  const candidates: XY[][] = [[a, ...kept.slice(1, -1), b], [a, ...path.filter((_, i) => i % 4 === 0 && i > 0 && i < path.length - 1), b]];
  for (const pts of candidates) {
    // A gentle bend even when the way is clear, so a leg reads as a hand-drawn line and not a ruler stroke.
    const bent = pts.length === 2 ? [pts[0], { x: (pts[0].x + pts[1].x) / 2 + (pts[1].y - pts[0].y) * 0.06, y: (pts[0].y + pts[1].y) / 2 - (pts[1].x - pts[0].x) * 0.06 }, pts[1]] : pts;
    for (const test of [bent, pts]) {
      const curve = smooth(test);
      if (curve.samples.slice(2, -2).every((s) => isLand(s))) return curve;
    }
  }
  // The straight polyline of the safe path: always on land.
  const polyline = [a, ...kept.slice(1, -1), b];
  return { d: polyline.map((q, i) => `${i ? "L" : "M"}${r1(q.x)} ${r1(q.y)}`).join(""), samples: polyline };
}
