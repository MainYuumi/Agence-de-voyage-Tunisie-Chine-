/**
 * The Sidi Bou Saïd birdcage: wire onion dome, rings, hook, and a small bird.
 * Sways gently from its hook (transform only); still under reduced motion.
 */
export function Birdcage({ className = "", label }: { className?: string; label?: string }) {
  const BLUE = "#0F5BA7";
  const BLUE_DEEP = "#0B3D6E";
  // Dome bars: from the top knob (60, 40) to the base ring, as curved lines.
  const bars = [-44, -30, -15, 0, 15, 30, 44];

  return (
    <svg
      viewBox="0 0 120 200"
      className={`birdcage ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <g className="birdcage-swing">
        {/* Hook and chain. */}
        <path d="M60 2 C 70 2, 70 14, 60 14 C 54 14, 54 8, 58 8" fill="none" stroke={BLUE_DEEP} strokeWidth={2.2} strokeLinecap="round" />
        <line x1={60} y1={14} x2={60} y2={30} stroke={BLUE_DEEP} strokeWidth={2} />
        {/* Finial. */}
        <circle cx={60} cy={34} r={5} fill={BLUE} />
        <path d="M54 40 H66 L62 46 H58 Z" fill={BLUE_DEEP} />
        {/* Onion dome bars. */}
        {bars.map((x) => (
          <path
            key={x}
            d={`M60 46 C ${60 + x * 1.5} 62, ${60 + x * 1.15} 96, ${60 + x} 120 L ${60 + x} 170`}
            fill="none"
            stroke={BLUE}
            strokeWidth={1.6}
          />
        ))}
        {/* Rings. */}
        <ellipse cx={60} cy={80} rx={34} ry={4} fill="none" stroke={BLUE} strokeWidth={1.6} />
        <ellipse cx={60} cy={120} rx={45} ry={5} fill="none" stroke={BLUE_DEEP} strokeWidth={2} />
        <ellipse cx={60} cy={145} rx={45} ry={5} fill="none" stroke={BLUE} strokeWidth={1.4} />
        {/* Decorative scrolls between rings. */}
        {[-30, 0, 30].map((x) => (
          <path key={x} d={`M${60 + x - 7} 133 q 7 -10 14 0 q -7 10 -14 0`} fill="none" stroke={BLUE} strokeWidth={1.3} />
        ))}
        {/* Perch and bird. */}
        <line x1={34} y1={158} x2={86} y2={158} stroke={BLUE_DEEP} strokeWidth={2} />
        <g className="birdcage-bird">
          <path d="M52 157 C 50 147, 58 141, 64 143 C 68 139, 74 141, 73 146 L 78 147 L 72 149 C 71 155, 64 158, 58 157 L 49 161 Z" fill="#F2B33D" />
          <circle cx={69} cy={145} r={1.2} fill={BLUE_DEEP} />
        </g>
        {/* Base tray. */}
        <path d="M14 170 H106 L100 180 H20 Z" fill={BLUE} />
        <rect x={24} y={180} width={72} height={4} fill={BLUE_DEEP} />
      </g>
    </svg>
  );
}
