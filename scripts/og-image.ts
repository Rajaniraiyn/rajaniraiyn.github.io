// Open Graph cards (1200x630 PNG) for every indexable page, drawn at build as SVG in Geist Mono
// and rasterized with resvg. (resvg can't draw Departure Mono's CFF outlines, so the pixel font
// stays on the site.) A monospaced font makes wrapping exact: a line holds a known number of
// characters at a given size.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
// @ts-expect-error: no types; decompress(Uint8Array) => Promise<Uint8Array>
import { decompress } from "wawoff2";

const WIDTH = 1200;
const HEIGHT = 630;
const PAD = 80;
const fontsDir = resolve(import.meta.dirname, "../src/assets/fonts");

// resvg reads font files, not woff2: decompress the site's Geist Mono once into the build cache.
let fonts: Promise<string[]> | undefined;
const loadFonts = () =>
  (fonts ??= (async () => {
    const cache = resolve(import.meta.dirname, "../node_modules/.cache/og");
    mkdirSync(cache, { recursive: true });
    const file = resolve(cache, "geist-mono-latin.ttf");
    const woff2 = readFileSync(resolve(fontsDir, "geist-mono-latin.woff2"));
    writeFileSync(file, await decompress(woff2));
    return [file];
  })());

const escape = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (char) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot" }[char]};`,
  );

/** Greedy word wrap to `columns` characters, at most `lines` lines, the last one ellipsized. */
function wrap(text: string, columns: number, lines: number) {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= columns) line = next;
    else {
      out.push(line);
      line = word;
    }
  }
  if (line) out.push(line);
  if (out.length > lines) {
    out.length = lines;
    out[lines - 1] = `${out[lines - 1]!.slice(0, columns - 1).trimEnd()}…`;
  }
  return out;
}

/** Artwork behind each card (generated with Codex from ogimage.gallery references; no text in it). */
export type OgArt = "home" | "work" | "open-source" | "writing";
const artDir = resolve(import.meta.dirname, "../src/assets/og");
const art = (name: OgArt) =>
  `data:image/jpeg;base64,${readFileSync(resolve(artDir, `${name}.jpg`)).toString("base64")}`;

// Text sits in the quiet left part of the artwork.
const COLUMN = 560;

export async function ogImage(page: {
  title: string;
  description: string;
  url: string;
  art: OgArt;
}) {
  // Geist Mono advances 0.6em per glyph.
  const columns = (size: number) => Math.floor((COLUMN - PAD) / (size * 0.6));
  // The largest size at which the title fits two lines without cutting a word.
  const titleSize =
    [56, 48, 42, 36].find(
      (size) => wrap(page.title, columns(size), 3).length <= 2,
    ) ?? 36;
  const titleLines = wrap(page.title, columns(titleSize), 2);
  const descriptionLines = wrap(page.description, columns(22), 5);
  const titleTop = 230;
  const descriptionTop =
    titleTop + (titleLines.length - 1) * titleSize * 1.12 + 64;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#050506" stop-opacity="0.92"/>
      <stop offset="0.42" stop-color="#050506" stop-opacity="0.7"/>
      <stop offset="0.62" stop-color="#050506" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="#050506"/>
  <image href="${art(page.art)}" width="${WIDTH}" height="${HEIGHT}" preserveAspectRatio="xMidYMid slice"/>
  <rect width="100%" height="100%" fill="url(#fade)"/>
  <rect x="${PAD}" y="86" width="28" height="6" rx="3" fill="#ED9069"/>
  <text x="${PAD + 44}" y="96" font-family="Geist Mono" font-size="24" fill="#d4d4d8" letter-spacing="2">RAJANIRAIYN</text>
  ${titleLines
    .map(
      (line, index) =>
        `<text x="${PAD}" y="${titleTop + index * titleSize * 1.12}" font-family="Geist Mono" font-size="${titleSize}" fill="#fafafa" stroke="#fafafa" stroke-width="1.6">${escape(line)}</text>`,
    )
    .join("\n  ")}
  ${descriptionLines
    .map(
      (line, index) =>
        `<text x="${PAD}" y="${descriptionTop + index * 33}" font-family="Geist Mono" font-size="22" fill="#a1a1aa">${escape(line)}</text>`,
    )
    .join("\n  ")}
  <text x="${PAD}" y="${HEIGHT - 64}" font-family="Geist Mono" font-size="22" fill="#71717a">${escape(page.url)}</text>
</svg>`;
  const resvg = new Resvg(svg, {
    font: {
      fontFiles: await loadFonts(),
      loadSystemFonts: false,
      defaultFontFamily: "Geist Mono",
    },
  });
  return resvg.render().asPng();
}
