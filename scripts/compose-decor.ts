import "./load-env";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import * as React from "react";
import { createElement } from "react";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { DECOR, WREATH, wreathSegment, type Piece } from "../components/sbs/JasminePhotos";
import { DoorVines } from "../components/sbs/DoorJasmine";

/**
 * `npx tsx scripts/compose-decor.ts`: pre-composes the jasmine of the home page into a few transparent images
 * (public/decor/composite) instead of hundreds of <img>:
 *  - the garland's half-circle top and its base (they depend on the frame's width only),
 *  - the two vines of the door (the door has a fixed shape).
 * The straight sides of the garland stay separate (their spacing follows the frame's height) and so do the
 * few swaying flowers. Placement code is untouched: the pieces are laid out by the same modules (WREATH,
 * DoorVines), drawn by Chromium, cropped and saved as WebP; the geometry is written to
 * components/sbs/composites.generated.ts. Run again whenever the placements or the cut-outs change.
 */
// tsx compiles JSX with the classic runtime (tsconfig keeps `preserve` for Next.js): React must be global.
Object.assign(globalThis, { React });

const ROOT = resolve(__dirname, "..");
const OUT = join(ROOT, "public/decor/composite");
// Pictures are served to the blank page from disk under this made-up address.
const HOST = "http://decor.local/decor";
const FILE = (name: string) => `${HOST}/${name}.webp`;

const CSS = `html,body{margin:0;background:transparent}*{box-sizing:border-box}
.absolute{position:absolute}.inset-0{inset:0}.max-w-none{max-width:none}.overflow-visible{overflow:visible}.block{display:block}.w-full{width:100%}
.pointer-events-none{pointer-events:none}.select-none{user-select:none}img{height:auto}
.door-vines,.container{container-type:inline-size}.stage{position:absolute;container-type:inline-size}`;

const pieceHtml = (p: Piece) =>
  `<img src="${FILE(p.name)}" class="absolute max-w-none" style="left:${p.left};top:${p.top};width:${p.width};transform:translate(-50%,-50%) rotate(${p.rotate}deg)${p.flip ? " scaleX(-1)" : ""}">`;

type Region = { left: number; top: number; width: number; height: number }; // cqw, relative to the stage

async function capture(
  page: import("@playwright/test").Page,
  html: string,
  stage: { widthCqw: number; heightCqw: number },
  pxPerCqw: number,
  region?: Region,
): Promise<{ png: Buffer; region: Region }> {
  const ORIGIN = 1200; // keeps everything the stage overflows inside the page
  const W = stage.widthCqw * pxPerCqw;
  const H = stage.heightCqw * pxPerCqw;
  await page.setViewportSize({ width: Math.ceil(W + 2 * ORIGIN + 800), height: Math.ceil(H + 2 * ORIGIN + 800) });
  await page.setContent(
    `<style>${CSS}</style><div class="stage" style="left:${ORIGIN}px;top:${ORIGIN}px;width:${W}px;height:${H}px">${html}</div>`,
    { waitUntil: "load" },
  );
  await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r))))));
  let r = region;
  if (!r) {
    const b = await page.evaluate(
      ({ ORIGIN }) => {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        document.querySelectorAll("img, svg path, svg ellipse, svg rect").forEach((el) => {
          const q = el.getBoundingClientRect();
          if (!q.width && !q.height) return;
          x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom);
        });
        return { x0: x0 - ORIGIN, y0: y0 - ORIGIN, x1: x1 - ORIGIN, y1: y1 - ORIGIN };
      },
      { ORIGIN },
    );
    const k = 100 / W; // px -> cqw
    const floor = (v: number) => Math.floor(v * 2) / 2;
    const ceil = (v: number) => Math.ceil(v * 2) / 2;
    const left = floor(b.x0 * k - 1), top = floor(b.y0 * k - 1);
    r = { left, top, width: ceil(b.x1 * k + 1) - left, height: ceil(b.y1 * k + 1) - top };
  }
  const png = await page.screenshot({
    omitBackground: true,
    clip: { x: ORIGIN + (r.left * W) / 100, y: ORIGIN + (r.top * W) / 100, width: Math.round((r.width * W) / 100), height: Math.round((r.height * W) / 100) },
  });
  return { png, region: r };
}

async function save(name: string, png: Buffer) {
  const file = join(OUT, `${name}.webp`);
  const info = await sharp(png).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(file);
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
  return { w: info.width, h: info.height };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await page.route("http://decor.local/**", (route) => {
    const name = new URL(route.request().url()).pathname.replace(/^\/decor\//, "");
    route.fulfill({ body: readFileSync(join(ROOT, "public/decor", name)), contentType: "image/webp" });
  });
  void DECOR;

  const result: Record<string, unknown> = {};

  // Garland: arc (stage 100 cqw wide, 60 tall) and base (stage 100 x 100, the base sits at 100% + out).
  for (const [segment, heightCqw] of [["arc", 60], ["base", 100]] as const) {
    const html = WREATH.filter((p) => !p.sway && wreathSegment(p) === segment).map(pieceHtml).join("");
    let region: Region | undefined;
    const sizes: Record<string, { w: number; h: number }> = {};
    for (const [label, px] of [["s", 9], ["l", 15]] as const) {
      const out = await capture(page, html, { widthCqw: 100, heightCqw }, px, region);
      region ??= out.region;
      sizes[label] = await save(`wreath-${segment}-${label}`, out.png);
    }
    result[`wreath_${segment}`] = { region, sizes };
  }

  // Door vines: the unit is 100 cqw wide and 148.21 tall.
  {
    const markup = renderToStaticMarkup(createElement(DoorVines)).replaceAll('src="/decor/', `src="${HOST}/`);
    let region: Region | undefined;
    const sizes: Record<string, { w: number; h: number }> = {};
    for (const [label, px] of [["s", 3.6], ["l", 6]] as const) {
      const out = await capture(page, markup, { widthCqw: 100, heightCqw: 148.21 }, px, region);
      region ??= out.region;
      sizes[label] = await save(`door-vines-${label}`, out.png);
    }
    result.door_vines = { region, sizes };
  }

  await browser.close();
  writeFileSync(
    join(ROOT, "components/sbs/composites.generated.ts"),
    `// Generated by scripts/compose-decor.ts: do not edit. Region = where the image sits, in cqw of its frame;\n// sizes = pixel size of the small (s) and large (l) files.\nexport const COMPOSITES = ${JSON.stringify(result, null, 2)} as const;\n`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
