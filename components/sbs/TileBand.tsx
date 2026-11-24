import { useId } from "react";
import { TilePatternDef } from "./DoorArt";

/**
 * Section separator: a frieze of Tunisian ceramic, full width. A row of
 * Nabeul tiles framed by two narrow borders of small blue triangles, as on
 * the glazed friezes that run along the walls of Sidi Bou Saïd. Decorative.
 */
export function TileBand({ className = "", height = 28 }: { className?: string; height?: number }) {
  const id = useId().replace(/:/g, "");
  const edge = Math.round(height * 0.32);
  const total = height + edge * 2;
  return (
    <div aria-hidden className={`w-full ${className}`}>
      <svg width="100%" height={total} className="block" focusable="false">
        <defs>
          <TilePatternDef id={`tile-${id}`} scale={height / 40} />
          {/* Border: deep-blue teeth on white glaze, pointing towards the tiles. */}
          <pattern id={`teeth-top-${id}`} width={edge * 1.6} height={edge} patternUnits="userSpaceOnUse">
            <rect width={edge * 1.6} height={edge} fill="#FBFCFD" />
            <path d={`M0 0 H${edge * 1.6} L${edge * 0.8} ${edge} Z`} fill="#0B3D6E" />
          </pattern>
          <pattern id={`teeth-bottom-${id}`} width={edge * 1.6} height={edge} patternUnits="userSpaceOnUse">
            <rect width={edge * 1.6} height={edge} fill="#FBFCFD" />
            <path d={`M0 ${edge} H${edge * 1.6} L${edge * 0.8} 0 Z`} fill="#0B3D6E" />
          </pattern>
        </defs>
        <rect width="100%" height={edge} fill={`url(#teeth-top-${id})`} />
        {/* Patterns start at the origin of their user space: translate so each row is whole. */}
        <g transform={`translate(0 ${edge})`}>
          <rect width="100%" height={height} fill={`url(#tile-${id})`} />
        </g>
        <g transform={`translate(0 ${edge + height})`}>
          <rect width="100%" height={edge} fill={`url(#teeth-bottom-${id})`} />
        </g>
        <rect width="100%" height={1} fill="#0B3D6E" />
        <rect y={edge - 0.5} width="100%" height={1} fill="#0F5BA7" />
        <rect y={edge + height - 0.5} width="100%" height={1} fill="#0F5BA7" />
        <rect y={total - 1} width="100%" height={1} fill="#0B3D6E" />
      </svg>
    </div>
  );
}
