import { NextResponse, type NextRequest } from "next/server";
import { aiEnabled } from "@/lib/ai/config";
import { toursThroughPlace } from "@/lib/map/stops";
import { MAX_PHOTO_BYTES, PHOTO_SYSTEM, isUncertain, matchTours, parsePhotoGuess, photoUserPrompt, prepareImage } from "@/lib/ai/photo";
import { AiBusyError, getProvider } from "@/lib/ai/provider";
import { PHOTOS, photoSrc, resolvePhoto } from "@/lib/images";
import { LOCALES } from "@/lib/constants";
import { pick, tr } from "@/lib/localized";
import { prisma } from "@/lib/prisma";
import { AI_PHOTO_LIMIT, clientIp, isRateLimited, recordHit } from "@/lib/rate-limit";

/**
 * Search by photo. The upload is read into memory, checked, shrunk and sent to the provider; it is never written
 * anywhere. Answers `{ ok: false, error }` with a short code the page translates.
 */
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  const provider = aiEnabled() ? getProvider() : null;
  if (!provider) return fail("unavailable", 404);

  // Declared size first (the body is not read at all when it is far too big); the file itself is measured below.
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_PHOTO_BYTES + 64 * 1024) return fail("tooLarge", 413);

  const ip = await clientIp();
  if (await isRateLimited(AI_PHOTO_LIMIT, ip)) return fail("rateLimited", 429);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("type");
  }
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0) return fail("type");
  if (file.size > MAX_PHOTO_BYTES) return fail("tooLarge", 413);
  const rawLocale = String(form.get("locale") ?? "");
  const locale = (LOCALES as readonly string[]).includes(rawLocale) ? rawLocale : "zh";

  const image = await prepareImage(Buffer.from(await file.arrayBuffer()));
  if (!image) return fail("type");

  await recordHit(AI_PHOTO_LIMIT.scope, ip);
  let guess;
  try {
    guess = parsePhotoGuess(await provider.complete({ system: PHOTO_SYSTEM, user: photoUserPrompt(), image }));
  } catch (err) {
    console.error(JSON.stringify({ event: "ai.photo.failed", message: err instanceof Error ? err.message : String(err) }));
    // Free quota used up or provider overloaded: a calm "come back later", never a crash.
    return err instanceof AiBusyError ? fail("busy", 503) : fail("unavailable", 502);
  }
  if (!guess) return fail("unclear", 502);

  const tours = await prisma.tour.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    include: { images: { select: { url: true } }, days: { select: { place: true, lat: true, lng: true } } },
  });
  const matched = matchTours(guess, tours.map((t) => ({ slug: t.slug, theme: t.theme, photoSrcs: [t.heroImage, ...t.images.map((i) => i.url)].map(photoSrc) })));
  const bySlug = new Map(tours.map((t) => [t.slug, t]));
  const forMatch = tours.map((t) => ({ slug: t.slug, theme: t.theme, photoSrcs: [t.heroImage, ...t.images.map((i) => i.url)].map(photoSrc) }));
  // One entry per probable place, with the circuits it leads to: the visitor can pick one when the guess is uncertain.
  const perPlace = [...new Map(guess.matches.map((m) => [PHOTOS[m.id].place.en, m])).values()].map((m) => ({
    en: PHOTOS[m.id].place.en,
    name: pick(PHOTOS[m.id].place, locale),
    zh: PHOTOS[m.id].place.zh,
    confidence: m.confidence,
    matched: matchTours({ placeType: guess.placeType, matches: [m] }, forMatch),
  }));
  // "Passes through": the circuits whose programme names the place or has a stage within 15 km of it (lib/map/stops.ts),
  // not just those that show a photo of it. Their region is the place's region; when none goes through it, the circuits
  // of the same kind of place are offered as "nearby".
  const places = perPlace.map((p) => {
    const through = toursThroughPlace(PHOTOS[guess.matches.find((m) => PHOTOS[m.id].place.en === p.en)!.id].place, tours);
    const regions = through.map((slug) => bySlug.get(slug)?.region).filter((r): r is NonNullable<typeof r> => !!r && r !== "TROIS");
    const region = [...new Set(regions)].sort((a, b) => regions.filter((r) => r === b).length - regions.filter((r) => r === a).length)[0] ?? null;
    const nearby = (region ? tours.filter((t) => (t.region === region || t.region === "TROIS") && !through.includes(t.slug)).map((t) => t.slug) : p.matched.map((x) => x.slug).filter((s) => !through.includes(s))).slice(0, 3);
    return { name: p.name, nameZh: p.zh, confidence: p.confidence, tours: p.matched.map((x) => x.slug), through, nearby, region };
  });
  // Every circuit that may be shown: the overall answer first, then those only a chosen place leads to.
  const shown = new Map(matched.map((x) => [x.slug, x.reason]));
  for (const p of perPlace) for (const x of p.matched) if (!shown.has(x.slug)) shown.set(x.slug, x.reason);
  for (const p of places) for (const slug of [...p.through, ...p.nearby]) if (!shown.has(slug)) shown.set(slug, "type");

  return NextResponse.json({
    ok: true,
    placeType: guess.placeType,
    // Probable places: the library's own names, never a certainty.
    uncertain: isUncertain(guess),
    places,
    tours: [...shown].flatMap(([slug, reason]) => {
      const t = bySlug.get(slug);
      if (!t) return [];
      const known = resolvePhoto(t.heroImage);
      return [
        {
          slug,
          reason,
          title: tr(t, "title", locale),
          subtitle: tr(t, "subtitle", locale),
          region: t.region,
          days: t.durationDays,
          priceEur: t.priceEur,
          photo: { src: photoSrc(t.heroImage), alt: known ? pick(known.alt, locale) : tr(t, "title", locale) },
        },
      ];
    }),
  });
}
