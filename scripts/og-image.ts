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

export async function ogImage(page: {
  title: string;
  description: string;
  url: string;
}) {
  // Geist Mono advances 0.6em per glyph.
  // The largest size that keeps a short title on one line.
  const titleSize = page.title.length * 72 * 0.6 <= WIDTH - PAD * 2 ? 72 : 56;
  const titleLines = wrap(
    page.title,
    Math.floor((WIDTH - PAD * 2) / (titleSize * 0.6)),
    2,
  );
  const descriptionLines = wrap(
    page.description,
    Math.floor((WIDTH - PAD * 2) / (28 * 0.6)),
    4,
  );
  const titleTop = 250;
  const descriptionTop = titleTop + titleLines.length * titleSize * 1.1 + 36;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="#ffffff" fill-opacity="0.07"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="#09090b"/>
  <rect width="100%" height="100%" fill="url(#dots)"/>
  <path d="M${WIDTH / 2 - 250} 0h500v84a40 40 0 0 1-40 40h-420a40 40 0 0 1-40-40z" fill="#18181b"/>
  <text x="${WIDTH / 2}" y="80" text-anchor="middle" font-family="Geist Mono" font-size="40" fill="#fafafa" stroke="#fafafa" stroke-width="1.2" letter-spacing="4">RAJANIRAIYN</text>
  ${titleLines
    .map(
      (line, index) =>
        `<text x="${PAD}" y="${titleTop + index * titleSize * 1.1}" font-family="Geist Mono" font-size="${titleSize}" fill="#fafafa" stroke="#fafafa" stroke-width="2">${escape(line.toUpperCase())}</text>`,
    )
    .join("\n  ")}
  ${descriptionLines
    .map(
      (line, index) =>
        `<text x="${PAD}" y="${descriptionTop + index * 40}" font-family="Geist Mono" font-size="28" fill="#a1a1aa">${escape(line)}</text>`,
    )
    .join("\n  ")}
  <rect x="${PAD}" y="${HEIGHT - 92}" width="${WIDTH - PAD * 2}" height="1" fill="#27272a"/>
  <text x="${PAD}" y="${HEIGHT - 50}" font-family="Geist Mono" font-size="24" fill="#71717a">${escape(page.url)}</text>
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
