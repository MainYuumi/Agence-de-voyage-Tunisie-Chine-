import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/compte", "/reservation", "/fr/compte", "/en/compte", "/fr/reservation", "/en/reservation"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
