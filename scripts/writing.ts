// Refreshes the writing page's external entries: `bun run sync:writing`.
// Fetches metadata from the DEV.to API, YouTube oEmbed or Open Graph tags (src/data/writing-sources.ts),
// downloads each cover once, re-encodes it as WebP no wider than COVER_WIDTH into
// src/assets/writing/, and writes src/data/writing.json. Covers already on disk are reused.
import { mkdir, readdir, rm } from "node:fs/promises";
import {
  covers,
  devto,
  type LinkSource,
  links,
} from "../src/data/writing-sources";
import type { ExternalEntry, WritingSnapshot } from "../src/data/writing";

const COVER_WIDTH = 768;
const ASSETS = new URL("../src/assets/writing/", import.meta.url);
const OUT = new URL("../src/data/writing.json", import.meta.url);
const headers = { "User-Agent": "rajaniraiyn.dev-sync" };

const clean = (text: string) =>
  text
    .replace(/[\p{Extended_Pictographic}️]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

/** An entry before its cover is fetched: candidate image URLs, best first. */
type Draft = Omit<ExternalEntry, "cover"> & {
  images: (string | null | undefined)[];
};

type DevToArticle = {
  title: string;
  description: string;
  url: string;
  canonical_url: string;
  published_at: string;
  reading_time_minutes: number;
  public_reactions_count: number;
  cover_image: string | null;
  social_image: string | null;
};

async function fromDevTo(): Promise<Draft[]> {
  const response = await fetch(
    `https://dev.to/api/articles?username=${devto.user}&per_page=100`,
    { headers },
  );
  if (!response.ok) throw new Error(`DEV.to API: ${response.status}`);
  const articles = (await response.json()) as DevToArticle[];
  return articles
    .filter((article) => {
      if (article.canonical_url.includes("youtu")) return false; // video cross-posts
      return (
        article.public_reactions_count >= devto.minReactions ||
        (Number(article.published_at.slice(0, 4)) >= devto.recent.year &&
          article.reading_time_minutes >= devto.recent.minMinutes)
      );
    })
    .map((article) => ({
      id: `devto-${slug(article.title)}`,
      kind: "article",
      source: "DEV",
      title: clean(article.title),
      date: article.published_at.slice(0, 10),
      href: article.url,
      description: clean(article.description),
      readingMinutes: article.reading_time_minutes,
      images: [article.cover_image, article.social_image],
    }));
}

/** Open Graph and article tags from a page's head. */
async function openGraph(url: string) {
  const tags: Record<string, string> = {};
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  await new HTMLRewriter()
    .on("meta", {
      element(element) {
        const key =
          element.getAttribute("property") ?? element.getAttribute("name");
        const value = element.getAttribute("content");
        if (key && value && !(key in tags)) tags[key] = value;
      },
    })
    .transform(response)
    .text();
  return tags;
}

async function fromLink(link: LinkSource): Promise<Draft> {
  const url = new URL(link.url);
  const youtube =
    url.hostname.endsWith("youtube.com") || url.hostname === "youtu.be";
  const x = url.hostname === "x.com" || url.hostname === "twitter.com";
  let title = link.title;
  let date = link.date;
  let description = link.description;
  let image = link.image;
  if (youtube) {
    const response = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link.url)}`,
      { headers },
    );
    const video = response.ok
      ? ((await response.json()) as { title: string; thumbnail_url: string })
      : undefined;
    title ??= video?.title;
    image ??= video?.thumbnail_url;
  }
  if (!x && (!title || !date || !description || !image)) {
    const tags = await openGraph(link.url).catch(
      () => ({}) as Record<string, string>,
    );
    title ??= tags["og:title"] ?? tags["twitter:title"];
    description ??= tags["og:description"] ?? tags.description;
    image ??= tags["og:image"] ?? tags["twitter:image"];
    date ??= (tags["article:published_time"] ?? tags.datePublished)?.slice(
      0,
      10,
    );
  }
  if (!title || !date)
    throw new Error(
      `${link.url}: set its title and date in writing-sources.ts`,
    );
  return {
    id: `${youtube ? "youtube" : x ? "x" : "link"}-${slug(title)}`,
    kind: youtube ? "video" : "article",
    source: youtube ? "YouTube" : x ? "X" : url.hostname.replace(/^www\./, ""),
    title: clean(title),
    date,
    href: link.url,
    ...(description ? { description: clean(description) } : {}),
    images: [image],
  };
}

/** Downloads and re-encodes a cover once (the first candidate that decodes); returns its file and size. */
async function cover(id: string, images: Draft["images"]) {
  const file = `${id}.webp`;
  const target = new URL(file, ASSETS);
  if (!(await Bun.file(target).exists())) {
    let written = false;
    for (const image of images) {
      if (!image) continue;
      try {
        const response = await fetch(image, { headers });
        if (!response.ok) throw new Error(String(response.status));
        const bytes = new Uint8Array(await response.arrayBuffer());
        const { width, height } = await new Bun.Image(bytes).metadata();
        const scale = Math.min(1, COVER_WIDTH / width);
        await new Bun.Image(bytes)
          .resize(Math.round(width * scale), Math.round(height * scale))
          .webp({ quality: 72 })
          .write(target);
        written = true;
        break;
      } catch (error) {
        console.warn(`Cover for ${id} from ${image}: ${error}`);
      }
    }
    if (!written) return undefined;
  }
  const { width, height } = await new Bun.Image(
    new Uint8Array(await Bun.file(target).arrayBuffer()),
  ).metadata();
  return { file, width, height };
}

const drafts = [
  ...(await fromDevTo()),
  ...(await Promise.all(links.map(fromLink))),
];
await mkdir(ASSETS, { recursive: true });
const entries: ExternalEntry[] = [];
for (const { images, ...entry } of drafts) {
  const override = covers[entry.href];
  const art =
    override === null
      ? undefined
      : await cover(entry.id, override ? [override] : images);
  entries.push(art ? { ...entry, cover: art } : entry);
}
entries.sort((a, b) => b.date.localeCompare(a.date));

// Drop covers no entry uses any more.
const used = new Set(entries.map((entry) => entry.cover?.file));
for (const file of await readdir(ASSETS))
  if (file.endsWith(".webp") && !used.has(file) && !file.startsWith("post-"))
    await rm(new URL(file, ASSETS));

const snapshot: WritingSnapshot = {
  syncedAt: new Date().toISOString().slice(0, 10),
  entries,
};
await Bun.write(OUT, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(
  `Synced ${entries.length} external entries (${entries.filter((entry) => entry.cover).length} covers) -> src/data/writing.json`,
);
