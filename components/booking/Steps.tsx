import { getTranslations } from "next-intl/server";
import { pad2 } from "@/lib/format";

export async function Steps({ current, locale }: { current: 1 | 2 | 3 | 4; locale: string }) {
  const t = await getTranslations({ locale, namespace: "booking" });
  const steps = [t("step1"), t("step2"), t("step3"), t("step4")];
  return (
    <ol className="grid grid-cols-4 border-t border-rule">
      {steps.map((label, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "current" : "todo";
        return (
          <li
            key={label}
            aria-current={state === "current" ? "step" : undefined}
            className={`-mt-px border-t pt-3 text-xs sm:text-sm ${state === "current" ? "border-ink text-ink" : state === "done" ? "border-earth text-muted" : "border-transparent text-muted/70"}`}
          >
            <span className="index-num mr-2 hidden sm:inline">{pad2(n)}</span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
