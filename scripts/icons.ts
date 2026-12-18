// Raster fallbacks for the SVG favicon: /favicon.ico (16, 32 and 48 px, what crawlers and older
// browsers ask for by default), and a 180 px apple-touch-icon and 192/512 px PNGs for home screens.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";

const svg = readFileSync(
  resolve(import.meta.dirname, "../src/assets/favicon.svg"),
  "utf8",
);

export const png = (size: number) =>
  new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();

/** An ICO whose entries are PNGs (supported everywhere ICO is read today). */
export function ico(sizes: number[]) {
  const images = sizes.map(png);
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((image, i) => {
    const entry = 6 + 16 * i;
    const size = sizes[i] ?? 0;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(image.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  });
  return Buffer.concat([header, ...images]);
}
