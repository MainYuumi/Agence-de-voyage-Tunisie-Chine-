import type { CSSProperties } from "react";
import { Decor, type DecorName } from "@/components/sbs/JasminePhotos";

const r2 = (n: number) => Math.round(n * 100) / 100;
const FLOWERS: DecorName[] = ["star-b", "bud-white", "star-a", "leaf-tip", "double-b", "bud-white", "star-b", "leaf-tip", "star-a", "bud-white", "double-b", "leaf-tip"];

/** Round avatar with the person's initials, wreathed in jasmine (placements computed once, rounded: same on server and browser). */
export function JasmineAvatar({ initials, label }: { initials: string; label: string }) {
  return (
    <div className="relative mx-auto h-44 w-44 sm:h-52 sm:w-52" role="img" aria-label={label}>
      <div aria-hidden className="decor-shadow absolute inset-0">
        {FLOWERS.map((name, i) => {
          const angle = (i / FLOWERS.length) * Math.PI * 2 - Math.PI / 2;
          const style: CSSProperties = {
            left: `${r2(50 + Math.cos(angle) * 41)}%`,
            top: `${r2(50 + Math.sin(angle) * 41)}%`,
            width: name === "double-b" ? "26%" : name.startsWith("leaf") ? "20%" : "22%",
            transform: `translate(-50%, -50%) rotate(${Math.round((angle * 180) / Math.PI + 90 + (i % 2 ? 20 : -20))}deg)`,
          };
          return <Decor key={i} name={name} className="absolute max-w-none" style={style} />;
        })}
      </div>
      <div className="absolute inset-[17%] flex items-center justify-center rounded-full border border-blue-deep bg-surface font-serif text-4xl text-blue-deep sm:text-5xl" aria-hidden>
        {initials}
      </div>
    </div>
  );
}
