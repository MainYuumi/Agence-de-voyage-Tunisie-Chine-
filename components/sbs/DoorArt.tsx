/**
 * Sidi Bou Saïd studded doors, drawn in SVG. Pure markup (no hooks), usable
 * from server and client components. Studs are laid out from geometry so the
 * patterns follow the arch, like the hand-nailed motifs of real doors.
 */

const BLUE = "#0F5BA7";
const BLUE_DEEP = "#0B3D6E";
const STUD = "#16202C";

type Pt = [number, number];

/** Points evenly spaced on a straight segment, ends excluded. */
function line(a: Pt, b: Pt, step: number): Pt[] {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(len / step));
  return Array.from({ length: n - 1 }, (_, i) => {
    const t = (i + 1) / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}

/** Points on a circular arc (angles in degrees, SVG orientation: 0° = +x, 90° = +y). */
function arc(cx: number, cy: number, r: number, from: number, to: number, step: number): Pt[] {
  const sweep = ((to - from) * Math.PI * r) / 180;
  const n = Math.max(2, Math.round(Math.abs(sweep) / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

function ring(cx: number, cy: number, r: number, count: number): Pt[] {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

function lozenge(cx: number, cy: number, w: number, h: number, step: number): Pt[] {
  const top: Pt = [cx, cy - h];
  const right: Pt = [cx + w, cy];
  const bottom: Pt = [cx, cy + h];
  const left: Pt = [cx - w, cy];
  return [top, ...line(top, right, step), right, ...line(right, bottom, step), bottom, ...line(bottom, left, step), left, ...line(left, top, step)];
}

/** Rounds coordinates: trigonometry differs in the last digits between server and browser (hydration mismatch). */
const r2 = (n: number) => Math.round(n * 100) / 100;

function Studs({ points, r = 3.2 }: { points: Pt[]; r?: number }) {
  return (
    <g>
      {points.map(([px, py], i) => {
        const x = r2(px);
        const y = r2(py);
        return (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={STUD} />
          <circle cx={r2(x - r * 0.3)} cy={r2(y - r * 0.35)} r={r * 0.32} fill="#FBFCFD" opacity={0.45} />
        </g>
        );
      })}
    </g>
  );
}

/** Vertical planks: alternating faint stripes give the painted-wood texture. */
function Planks({ width, height, count, clipId }: { width: number; height: number; count: number; clipId: string }) {
  const w = width / count;
  return (
    <g clipPath={`url(#${clipId})`}>
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={i * w} y={0} width={w} height={height} fill={i % 2 ? "#0E57A0" : BLUE} />
      ))}
      {Array.from({ length: count - 1 }, (_, i) => (
        <line key={`l${i}`} x1={(i + 1) * w} y1={0} x2={(i + 1) * w} y2={height} stroke={BLUE_DEEP} strokeOpacity={0.35} strokeWidth={1} />
      ))}
    </g>
  );
}

function Knocker({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y - 18} r={6} fill={STUD} />
      <circle cx={x} cy={y} r={15} fill="none" stroke={STUD} strokeWidth={4} />
      <circle cx={x} cy={y + 15} r={4.5} fill={STUD} />
    </g>
  );
}

/*
 * Double door: 400 x 640 units, semicircular arch of radius 200 (springline y = 200).
 * Each leaf is drawn in its own 200 x 640 box so it can rotate independently.
 */
export const DOUBLE_DOOR = { width: 400, height: 640, radius: 200 } as const;

export function DoorLeafSvg({ side, idPrefix }: { side: "left" | "right"; idPrefix: string }) {
  const W = 200;
  const H = DOUBLE_DOOR.height;
  const R = DOUBLE_DOOR.radius;
  const left = side === "left";
  // Arch centre in leaf coordinates.
  const cx = left ? W : 0;
  const cy = R;
  const shape = left ? `M0 ${H} V${R} A${R} ${R} 0 0 1 ${W} 0 V${H} Z` : `M0 0 A${R} ${R} 0 0 1 ${W} ${R} V${H} H0 Z`;
  const clipId = `${idPrefix}-${side}-clip`;

  const inset = 14;
  const outer = left ? 0 : W; // outer vertical edge
  const inner = left ? W : 0; // meeting edge
  const dir = left ? 1 : -1;

  const border: Pt[] = [
    ...arc(cx, cy, R - inset, left ? 180 : 270, left ? 270 : 360, 22),
    ...line([outer + dir * inset, R], [outer + dir * inset, H - inset], 22),
    [outer + dir * inset, H - inset],
    ...line([outer + dir * inset, H - inset], [inner - dir * inset, H - inset], 22),
    [inner - dir * inset, H - inset],
    ...line([inner - dir * inset, H - inset], [inner - dir * inset, inset + 6], 22),
  ];
  const innerArc = arc(cx, cy, R - 62, left ? 180 : 270, left ? 270 : 360, 20);
  const medallionX = left ? 112 : 88;
  const medallion: Pt[] = [...ring(medallionX, 300, 46, 18), ...ring(medallionX, 300, 24, 9), [medallionX, 300]];
  const lowerMotif = left ? lozenge(100, 520, 56, 72, 18) : [];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" aria-hidden focusable="false">
      <defs>
        <clipPath id={clipId}>
          <path d={shape} />
        </clipPath>
      </defs>
      <Planks width={W} height={H} count={7} clipId={clipId} />
      <path d={shape} fill="none" stroke={BLUE_DEEP} strokeWidth={4} />
      {/* Meeting stile. */}
      <rect x={left ? W - 7 : 0} y={0} width={7} height={H} fill={BLUE_DEEP} clipPath={`url(#${clipId})`} />
      {!left ? (
        // Small inner door (khoukha) on the right leaf, with its own stud border.
        <g>
          <path d="M28 612 V420 A72 72 0 0 1 172 420 V612 Z" fill="none" stroke={BLUE_DEEP} strokeWidth={3} />
          <Studs points={[...arc(100, 420, 60, 180, 360, 18), ...line([40, 420], [40, 600], 18), ...line([160, 420], [160, 600], 18)]} r={2.6} />
        </g>
      ) : null}
      <Studs points={border} />
      <Studs points={innerArc} r={2.8} />
      <Studs points={medallion} />
      <Studs points={lowerMotif} r={2.8} />
      <Knocker x={left ? W - 26 : 26} y={360} />
    </svg>
  );
}

/*
 * Single door for cards: 300 x 520 units, semicircular arch of radius 150.
 */
export const SINGLE_DOOR = { width: 300, height: 520, radius: 150 } as const;

export function SingleDoorSvg({ idPrefix }: { idPrefix: string }) {
  const { width: W, height: H, radius: R } = SINGLE_DOOR;
  const shape = `M0 ${H} V${R} A${R} ${R} 0 0 1 ${W} ${R} V${H} Z`;
  const clipId = `${idPrefix}-single-clip`;
  const inset = 13;
  const border: Pt[] = [
    ...arc(R, R, R - inset, 180, 360, 20),
    ...line([W - inset, R], [W - inset, H - inset], 20),
    [W - inset, H - inset],
    ...line([W - inset, H - inset], [inset, H - inset], 20),
    [inset, H - inset],
    ...line([inset, H - inset], [inset, R], 20),
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" aria-hidden focusable="false" preserveAspectRatio="none">
      <defs>
        <clipPath id={clipId}>
          <path d={shape} />
        </clipPath>
      </defs>
      <Planks width={W} height={H} count={8} clipId={clipId} />
      <path d={shape} fill="none" stroke={BLUE_DEEP} strokeWidth={4} />
      {/* Moucharabieh grille in the arch. */}
      <g clipPath={`url(#${clipId})`}>
        <path d={`M${R - 58} ${R} A58 58 0 0 1 ${R + 58} ${R} Z`} fill={BLUE_DEEP} opacity={0.55} />
        {Array.from({ length: 7 }, (_, i) => (
          <line key={i} x1={R - 48 + i * 16} y1={R - 56} x2={R - 48 + i * 16} y2={R} stroke="#FBFCFD" strokeOpacity={0.55} strokeWidth={2} />
        ))}
        {Array.from({ length: 3 }, (_, i) => (
          <line key={`h${i}`} x1={R - 58} y1={R - 16 - i * 16} x2={R + 58} y2={R - 16 - i * 16} stroke="#FBFCFD" strokeOpacity={0.55} strokeWidth={2} />
        ))}
      </g>
      <Studs points={border} r={3} />
      <Studs points={arc(R, R, 70, 180, 360, 16)} r={2.6} />
      <Studs points={[...ring(R, 300, 40, 16), ...ring(R, 300, 20, 8), [R, 300]]} r={2.8} />
      <Studs points={lozenge(R, 430, 44, 52, 16)} r={2.6} />
      <Knocker x={W - 36} y={300} />
    </svg>
  );
}

/** Nabeul ceramic tile, as an SVG pattern definition (40 x 40 units). */
export function TilePatternDef({ id, scale = 1 }: { id: string; scale?: number }) {
  return (
    <pattern id={id} width={40} height={40} patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>
      <rect width={40} height={40} fill="#FBFCFD" />
      {/* Quarter circles at the corners form full circles across tiles. */}
      {[
        [0, 0],
        [40, 0],
        [0, 40],
        [40, 40],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={9} fill={BLUE} />
      ))}
      {/* Eight-pointed star (khatam). */}
      <rect x={11} y={11} width={18} height={18} fill={BLUE_DEEP} />
      <rect x={11} y={11} width={18} height={18} fill={BLUE_DEEP} transform="rotate(45 20 20)" />
      <circle cx={20} cy={20} r={5} fill="#F2B33D" />
      <circle cx={20} cy={20} r={1.8} fill={BLUE_DEEP} />
    </pattern>
  );
}

/**
 * Arched frame of Nabeul tiles around a double door (448 x 664 units: the
 * 400 x 640 door plus a 24-unit band). Drawn as a ring so the door shows through.
 */
export function DoorFrameSvg({ idPrefix }: { idPrefix: string }) {
  const b = 24;
  const W = DOUBLE_DOOR.width + b * 2;
  const H = DOUBLE_DOOR.height + b;
  const R = DOUBLE_DOOR.radius;
  const outerR = R + b;
  const d = [
    `M0 ${H} V${outerR} A${outerR} ${outerR} 0 0 1 ${W} ${outerR} V${H}`,
    `H${W - b} V${outerR} A${R} ${R} 0 0 0 ${b} ${outerR} V${H} Z`,
  ].join(" ");
  const patternId = `${idPrefix}-tiles`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" aria-hidden focusable="false">
      <defs>
        <TilePatternDef id={patternId} scale={0.6} />
      </defs>
      <path d={d} fill={`url(#${patternId})`} />
      <path d={d} fill="none" stroke={BLUE_DEEP} strokeWidth={2} />
    </svg>
  );
}
