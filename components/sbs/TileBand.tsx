import { useId } from "react";
import { TilePatternDef } from "./DoorArt";

/**
 * Section separator: a strip of Nabeul ceramic tiles between two fine blue
 * lines, full width. Decorative.
 */
export function TileBand({ className = "", height = 28 }: { className?: string; height?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <div aria-hidden className={`w-full ${className}`}>
      <div className="h-px bg-blue-deep" />
      <svg width="100%" height={height} className="block" focusable="false">
        <defs>
          <TilePatternDef id={`tile-${id}`} scale={height / 40} />
        </defs>
        <rect width="100%" height={height} fill={`url(#tile-${id})`} />
      </svg>
      <div className="h-px bg-blue-deep" />
    </div>
  );
}
