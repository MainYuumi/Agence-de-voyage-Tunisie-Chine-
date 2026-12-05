import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { aiEnabled } from "@/lib/ai/config";
import { LOCALES } from "@/lib/constants";
import { SITE_URL, localePath } from "@/lib/site";

export const dynamic = "force-dynamic";

const STATIC = ["/", "/circuits", "/experiences", "/sur-mesure", "/journal", "/a-propos", "/faq", "/contact", "/mentions-legales", "/cgv", "/confidentialite"];

function entry(path: string, lastModified?: Date, priority = 0.6): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l === "zh" ? "zh-Hans" : l] = `${SITE_URL}${localePath(l, path)}`;
  return { url: `${SITE_URL}${localePath("zh", path)}`, lastModified, priority, alternates: { languages } };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tours, articles] = await Promise.all([
    prisma.tour.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.article.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
  ]);
  return [
    ...(aiEnabled() ? ["/composer", "/recherche-photo"] : []).map((p) => entry(p, undefined, 0.5)),
    ...STATIC.map((p) => entry(p, undefined, p === "/" ? 1 : 0.6)),
    ...tours.map((t) => entry(`/circuits/${t.slug}`, t.updatedAt, 0.8)),
    ...articles.map((a) => entry(`/journal/${a.slug}`, a.updatedAt, 0.5)),
  ];
}
