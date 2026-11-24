/**
 * A bougainvillea branch in SVG: a curved stem, leaves, and clusters of
 * three-bract flowers. Positions come from a seeded generator so the drawing
 * is identical on server and client (no hydration mismatch).
 */

const PINK = "#D63A7A";
const PINK_LIGHT = "#E8649A";
const PINK_DEEP = "#B02A63";
const LEAF = "#3F7D4E";
const LEAF_DEEP = "#2C5E3A";
const STEM = "#5B4632";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Point on a cubic Bézier. */
function bezier(t: number, p0: number[], p1: number[], p2: number[], p3: number[]) {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
}

function Bract({ x, y, size, rotate, fill }: { x: number; y: number; size: number; rotate: number; fill: string }) {
  // Three heart-shaped bracts around a small yellow-white flower.
  const petal = `M0 0 C ${size * 0.55} ${-size * 0.2}, ${size * 0.6} ${-size * 0.95}, 0 ${-size} C ${-size * 0.6} ${-size * 0.95}, ${-size * 0.55} ${-size * 0.2}, 0 0 Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {[0, 120, 240].map((a) => (
        <path key={a} d={petal} fill={fill} transform={`rotate(${a})`} stroke={PINK_DEEP} strokeOpacity={0.35} strokeWidth={0.6} />
      ))}
      <circle r={size * 0.13} fill="#F7E9B0" />
      <circle r={size * 0.06} fill="#F2B33D" />
    </g>
  );
}

function Leaf({ x, y, size, rotate }: { x: number; y: number; size: number; rotate: number }) {
  const d = `M0 0 C ${size * 0.4} ${-size * 0.25}, ${size * 0.75} ${-size * 0.1}, ${size} 0 C ${size * 0.75} ${size * 0.12}, ${size * 0.4} ${size * 0.25}, 0 0 Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={d} fill={LEAF} />
      <path d={`M0 0 L ${size * 0.9} 0`} stroke={LEAF_DEEP} strokeWidth={0.8} />
    </g>
  );
}

type Props = {
  seed?: number;
  /** Number of flower clusters along the branch. */
  density?: number;
  className?: string;
  /** Mirror horizontally (branch hanging from the right). */
  flip?: boolean;
};

export function Bougainvillea({ seed = 7, density = 14, className = "", flip = false }: Props) {
  const rand = seeded(seed);
  // Stem: from the top-left corner, sweeping down and to the right.
  const p0 = [0, 10];
  const p1 = [140, -10];
  const p2 = [230, 160];
  const p3 = [320, 300];
  const stem = `M${p0} C${p1} ${p2} ${p3}`;

  const leaves: { x: number; y: number; size: number; rotate: number }[] = [];
  const flowers: { x: number; y: number; size: number; rotate: number; fill: string }[] = [];
  for (let i = 0; i < density; i++) {
    const t = 0.04 + (i / density) * 0.92;
    const [bx, by] = bezier(t, p0, p1, p2, p3);
    // Clusters spread around the stem; more hang below it (gravity).
    for (let j = 0; j < 4; j++) {
      const dx = (rand() - 0.5) * 70;
      const dy = (rand() - 0.25) * 70;
      flowers.push({
        x: bx + dx,
        y: by + dy,
        size: 9 + rand() * 8,
        rotate: rand() * 360,
        fill: [PINK, PINK_LIGHT, PINK][Math.floor(rand() * 3)],
      });
    }
    for (let j = 0; j < 2; j++) {
      leaves.push({ x: bx + (rand() - 0.5) * 40, y: by + (rand() - 0.5) * 40, size: 18 + rand() * 14, rotate: rand() * 360 });
    }
  }

  return (
    <svg
      viewBox="-40 -40 420 400"
      className={className}
      aria-hidden
      focusable="false"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d={stem} fill="none" stroke={STEM} strokeWidth={4} strokeLinecap="round" />
      {leaves.map((l, i) => (
        <Leaf key={`l${i}`} {...l} />
      ))}
      {flowers.map((f, i) => (
        <Bract key={`f${i}`} {...f} />
      ))}
    </svg>
  );
}
