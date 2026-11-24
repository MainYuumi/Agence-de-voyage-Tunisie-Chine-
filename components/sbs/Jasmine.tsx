/**
 * Tunisian jasmine (Jasminum sambac / grandiflorum) in SVG: a slender stem,
 * paired dark-green leaves, light sprays of white five-petal star flowers with
 * a barely-there pale-yellow heart, and a few closed buds blushed with pink.
 * Petals carry a very fine blue-grey outline so white flowers stay legible on
 * whitewashed walls. Seeded layout: identical on server and client.
 */

const PETAL = "#FFFFFF";
const PETAL_EDGE = "#B9C8D8";
const HEART = "#F3E6A6";
const BUD = "#FDF7F8";
const BUD_BLUSH = "#E9B7C6";
const LEAF = "#2E5A3A";
const LEAF_VEIN = "#244A2F";
const STEM = "#4C5B3A";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Rounds coordinates so server and client markup match exactly. */
const r2 = (n: number) => Math.round(n * 100) / 100;

function Flower({ x, y, size, rotate }: { x: number; y: number; size: number; rotate: number }) {
  // Narrow, slightly pointed petal from the centre outwards.
  const w = size * 0.26;
  const petal = `M0 0 C ${r2(w)} ${r2(-size * 0.3)}, ${r2(w * 0.8)} ${r2(-size * 0.85)}, 0 ${r2(-size)} C ${r2(-w * 0.8)} ${r2(-size * 0.85)}, ${r2(-w)} ${r2(-size * 0.3)}, 0 0 Z`;
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(rotate)})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={petal} fill={PETAL} stroke={PETAL_EDGE} strokeWidth={0.6} transform={`rotate(${a})`} />
      ))}
      <circle r={r2(size * 0.14)} fill={HEART} />
    </g>
  );
}

function Bud({ x, y, size, rotate }: { x: number; y: number; size: number; rotate: number }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(rotate)})`}>
      <line x1={0} y1={0} x2={0} y2={r2(size * 0.9)} stroke={STEM} strokeWidth={0.8} />
      <ellipse cx={0} cy={0} rx={r2(size * 0.26)} ry={r2(size * 0.55)} fill={BUD} stroke={PETAL_EDGE} strokeWidth={0.5} />
      <ellipse cx={0} cy={r2(-size * 0.3)} rx={r2(size * 0.2)} ry={r2(size * 0.24)} fill={BUD_BLUSH} opacity={0.75} />
    </g>
  );
}

function LeafPair({ x, y, size, rotate }: { x: number; y: number; size: number; rotate: number }) {
  const leaf = `M0 0 C ${r2(size * 0.25)} ${r2(-size * 0.22)}, ${r2(size * 0.7)} ${r2(-size * 0.2)}, ${r2(size)} 0 C ${r2(size * 0.7)} ${r2(size * 0.16)}, ${r2(size * 0.25)} ${r2(size * 0.18)}, 0 0 Z`;
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(rotate)})`}>
      {[-38, 38].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={leaf} fill={LEAF} />
          <path d={`M0 0 L ${r2(size * 0.85)} 0`} stroke={LEAF_VEIN} strokeWidth={0.6} />
        </g>
      ))}
    </g>
  );
}

type Pt = [number, number];
const bezier = (t: number, p0: Pt, p1: Pt, p2: Pt, p3: Pt): Pt => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]) as Pt;
};

type Props = {
  seed?: number;
  /** Number of flower sprays along the stem. */
  sprays?: number;
  className?: string;
  /** Mirror horizontally (stem coming from the right). */
  flip?: boolean;
};

export function Jasmine({ seed = 7, sprays = 7, className = "", flip = false }: Props) {
  const rand = seeded(seed);
  const p0: Pt = [0, 8];
  const p1: Pt = [120, -6];
  const p2: Pt = [210, 120];
  const p3: Pt = [300, 270];
  const stem = `M${p0} C${p1} ${p2} ${p3}`;

  const twigs: string[] = [];
  const leaves: { x: number; y: number; size: number; rotate: number }[] = [];
  const flowers: { x: number; y: number; size: number; rotate: number }[] = [];
  const buds: { x: number; y: number; size: number; rotate: number }[] = [];

  for (let i = 0; i < sprays; i++) {
    const t = 0.08 + (i / sprays) * 0.88;
    const [bx, by] = bezier(t, p0, p1, p2, p3);
    // A short twig leaving the stem, alternating sides, ending in a light spray.
    const side = i % 2 ? 1 : -1;
    const len = 26 + rand() * 26;
    const angle = (side > 0 ? 70 : -110) + (rand() - 0.5) * 40;
    const tx = bx + Math.cos((angle * Math.PI) / 180) * len;
    const ty = by + Math.sin((angle * Math.PI) / 180) * len + 10;
    twigs.push(`M${r2(bx)} ${r2(by)} Q ${r2((bx + tx) / 2 + side * 6)} ${r2((by + ty) / 2)} ${r2(tx)} ${r2(ty)}`);
    leaves.push({ x: (bx + tx) / 2, y: (by + ty) / 2, size: 16 + rand() * 8, rotate: angle + 90 });

    const count = 3 + Math.floor(rand() * 4);
    for (let j = 0; j < count; j++) {
      const a = rand() * Math.PI * 2;
      const d = 6 + rand() * 16;
      flowers.push({ x: tx + Math.cos(a) * d, y: ty + Math.sin(a) * d, size: 8 + rand() * 4, rotate: rand() * 72 });
    }
    // Closed buds at the tip of every other spray.
    if (i % 2 === 0) {
      for (let j = 0; j < 2; j++) {
        buds.push({ x: tx + (rand() - 0.5) * 22, y: ty + 12 + rand() * 12, size: 7 + rand() * 3, rotate: (rand() - 0.5) * 50 });
      }
    }
    // Leaf pairs along the stem.
    if (i % 2 === 1) leaves.push({ x: bx, y: by, size: 14 + rand() * 6, rotate: rand() * 360 });
  }

  return (
    <svg viewBox="-40 -40 400 360" className={className} aria-hidden focusable="false" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d={stem} fill="none" stroke={STEM} strokeWidth={2.2} strokeLinecap="round" />
      {twigs.map((d, i) => (
        <path key={`t${i}`} d={d} fill="none" stroke={STEM} strokeWidth={1.2} strokeLinecap="round" />
      ))}
      {leaves.map((l, i) => (
        <LeafPair key={`l${i}`} {...l} />
      ))}
      {buds.map((b, i) => (
        <Bud key={`b${i}`} {...b} />
      ))}
      {flowers.map((f, i) => (
        <Flower key={`f${i}`} {...f} />
      ))}
    </svg>
  );
}

/**
 * Machmoum: the small Tunisian jasmine bouquet, closed buds tied tight into a
 * dome on a thin stick, sold in the evening and worn behind the ear.
 */
export function Machmoum({ className = "" }: { className?: string }) {
  const rand = seeded(1858);
  const buds: { x: number; y: number; rotate: number }[] = [];
  // Concentric rows of buds forming a dome.
  for (let row = 0; row < 5; row++) {
    const radius = 4 + row * 7;
    const n = Math.max(1, row * 6);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + row * 0.3;
      buds.push({ x: 40 + Math.cos(a) * radius, y: 34 + Math.sin(a) * radius * 0.55 - (4 - row) * 3, rotate: (a * 180) / Math.PI + 90 + (rand() - 0.5) * 20 });
    }
  }
  return (
    <svg viewBox="0 0 80 130" className={className} aria-hidden focusable="false">
      <line x1={40} y1={50} x2={40} y2={126} stroke="#8A7A5C" strokeWidth={2} strokeLinecap="round" />
      {/* Green thread binding the bouquet. */}
      <path d="M33 52 L47 52 L42 60 L38 60 Z" fill={LEAF} />
      <path d="M36 61 L44 61" stroke="#3F7A4C" strokeWidth={1.5} />
      {buds.map((b, i) => (
        <g key={i} transform={`translate(${r2(b.x)} ${r2(b.y)}) rotate(${r2(b.rotate)})`}>
          <ellipse rx={2.6} ry={4.6} fill={BUD} stroke={PETAL_EDGE} strokeWidth={0.5} />
          <ellipse cy={-2.4} rx={1.8} ry={1.9} fill={BUD_BLUSH} opacity={0.7} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Half of a jasmine arch: a bouquet at the base (bottom left) and a stem that
 * rises and thins out towards the keystone (top right). Two halves, the second
 * mirrored, form an arch over a title. Wide and low (210 x 100), so it never
 * runs over the text it frames.
 */
export function JasmineArcHalf({ seed = 3, className = "", flip = false }: { seed?: number; className?: string; flip?: boolean }) {
  const rand = seeded(seed);
  const p0: Pt = [10, 92];
  const p1: Pt = [44, 44];
  const p2: Pt = [122, 16];
  const p3: Pt = [206, 20];
  const stem = `M${p0} C${p1} ${p2} ${p3}`;

  const twigs: string[] = [];
  const leaves: { x: number; y: number; size: number; rotate: number }[] = [];
  const flowers: { x: number; y: number; size: number; rotate: number }[] = [];
  const buds: { x: number; y: number; size: number; rotate: number }[] = [];

  // Dense at the base (the bouquet), sparse towards the keystone.
  const sprays = 7;
  for (let i = 0; i < sprays; i++) {
    const t = 0.04 + Math.pow(i / (sprays - 1), 1.6) * 0.9;
    const [bx, by] = bezier(t, p0, p1, p2, p3);
    const side = i % 2 ? 1 : -1;
    const len = (1 - t) * 16 + 8 + rand() * 6;
    const angle = (side > 0 ? 70 : -100) + (rand() - 0.5) * 30;
    const tx = bx + Math.cos((angle * Math.PI) / 180) * len;
    const ty = Math.min(by + Math.sin((angle * Math.PI) / 180) * len, 92);
    twigs.push(`M${r2(bx)} ${r2(by)} Q ${r2((bx + tx) / 2 + side * 3)} ${r2((by + ty) / 2)} ${r2(tx)} ${r2(ty)}`);
    leaves.push({ x: (bx + tx) / 2, y: (by + ty) / 2, size: 11 + rand() * 5, rotate: angle + 90 });
    const count = t < 0.35 ? 3 + Math.floor(rand() * 3) : 1 + Math.floor(rand() * 2);
    for (let j = 0; j < count; j++) {
      const a = rand() * Math.PI * 2;
      const d = 4 + rand() * 9;
      flowers.push({ x: tx + Math.cos(a) * d, y: Math.min(ty + Math.sin(a) * d, 90), size: 7 + rand() * 3, rotate: rand() * 72 });
    }
    if (i % 3 === 0) buds.push({ x: tx + (rand() - 0.5) * 14, y: Math.min(ty + 6 + rand() * 5, 92), size: 6 + rand() * 2, rotate: (rand() - 0.5) * 50 });
    if (i % 2 === 1) leaves.push({ x: bx, y: by, size: 10 + rand() * 4, rotate: rand() * 360 });
  }

  return (
    <svg viewBox="0 0 210 100" className={className} aria-hidden focusable="false" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d={stem} fill="none" stroke={STEM} strokeWidth={1.6} strokeLinecap="round" />
      {twigs.map((d, i) => (
        <path key={`t${i}`} d={d} fill="none" stroke={STEM} strokeWidth={0.9} strokeLinecap="round" />
      ))}
      {leaves.map((l, i) => (
        <LeafPair key={`l${i}`} {...l} />
      ))}
      {buds.map((b, i) => (
        <Bud key={`b${i}`} {...b} />
      ))}
      {flowers.map((f, i) => (
        <Flower key={`f${i}`} {...f} />
      ))}
    </svg>
  );
}
