import { defineRouting } from "next-intl/routing";
import { LOCALES } from "@/lib/constants";

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "zh",
  // Chinese URLs have no prefix (/circuits); others do (/fr/circuits).
  localePrefix: "as-needed",
  // Always land on Chinese first; the switcher in the header sets the cookie.
  localeDetection: false,
});
