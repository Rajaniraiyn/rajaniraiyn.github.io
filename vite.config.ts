import tailwind from "@tailwindcss/vite";
import { generateLlmsTxtArtifacts } from "@mdream/js/llms-txt";
import Beasties from "beasties";
import { getCompatibleVersions } from "baseline-browser-mapping";
import solid from "@solidjs/vite-plugin";
import { routePathFromFile } from "filesystem-routing";
import { DEFAULT_EXTENSIONS, fileRoutes } from "filesystem-routing/vite";
import { indexable, type PrerenderIntegration } from "prerender-crawler";
import { prerender, sitemap } from "prerender-crawler/vite";
import { htmlToMarkdown } from "mdream";
import { Features } from "lightningcss";
import { defineConfig } from "vite";
import * as pkg from "./package.json" with { type: "json" };
import { cn } from "@site/cn/vite";
import { mdx } from "@site/mdx/vite";
import { COMPANIES } from "./src/data/companies.ts";
import { readdirSync, readFileSync } from "node:fs";
import { readFrontmatter } from "./tools/mdx/frontmatter.ts";
import writing from "./src/data/writing.json" with { type: "json" };
import { atom, isPostInfo, published } from "./src/lib/writing.ts";
import {
  author,
  markdownPath,
  ogImagePath,
  pagePath,
  profiles,
} from "./src/meta.ts";
import { ogImage, type OgArt } from "./scripts/og-image.ts";
import { ico, png } from "./scripts/icons.ts";

const homepage = new URL(pkg.homepage);
// Baseline widely available as of today: Vite's default is a fixed 2023 snapshot. Advances when the package updates.
const target = getCompatibleVersions()
  .filter(({ browser }) => !browser.endsWith("_android"))
  .map(
    ({ browser, version }) =>
      (browser === "safari_ios" ? "ios" : browser) + version,
  );

export default defineConfig(({ command }) => ({
  base: homepage.pathname,
  build: { target },
  // Flatten CSS nesting in the output even where browsers support it: Beasties can't parse nested
  // selectors (ui-sdk's `&[data-open]` and the like), so it would leave those rules out of each
  // page's inlined critical CSS, and components would flash unstyled until the full sheet loads.
  css: { lightningcss: { include: Features.Nesting } },
  resolve: { tsconfigPaths: true },
  // ui-sdk: a pre-bundled core is a second copy, and its components throw in dev.
  optimizeDeps: { exclude: ["@ui-sdk/core"] },
  plugins: [
    // Vite 8 already minifies and vendor-prefixes CSS with Lightning CSS using `build.target`;
    // skipping Tailwind's own Lightning CSS passes avoids triple-prefixed declarations and redundant work.
    tailwind({ optimize: false }),
    mdx(),
    cn({ stylesheet: "src/styles.css" }),
    solid({
      // Named: on case-insensitive disks its default probe finds src/App, which dev HMR then never matches.
      start: {
        app: "src/app.tsx",
        document: "src/document.tsx",
        renderMode: "async",
        // Prerendered HTML stays on screen if a client error happens, instead of the generated catch-all message.
        productionErrorBoundary: false,
      },
      ssr: true,
      extensions: [".mdx"],
    }),
    fileRoutes({
      types: "src/file-routes.d.ts",
      // Draft posts are routes in dev only: a build never compiles, links or ships them.
      toPath: (file) =>
        command === "build" && isDraft(file)
          ? undefined
          : routePathFromFile(file),
      extensions: [...DEFAULT_EXTENSIONS, "mdx"],
    }),
    prerender({
      mode: "static",
      // GitHub Pages serves /404.html for any unknown path.
      pages: [
        "/",
        ...COMPANIES.map((company) => `/work/${company}`),
        "/open-source",
        "/wall-of-papers",
        "/writing",
        { path: "/404", filename: "404.html" },
      ],
      integrations: [
        criticalStyles(),
        sitemap({
          hostname: homepage.origin,
          // No lastmod: only posts have a real date, and a sitemap that gives it for some pages
          // and not others reads as unreliable. The Atom feed carries the posts' dates.
          trailingSlash: true,
        }),
        markdown(),
        openGraphImages(),
        writingFeed(),
        {
          name: "icons",
          teardown: ({ emitFile }) => {
            emitFile({ filename: "favicon.ico", contents: ico([16, 32, 48]) });
            emitFile({ filename: "apple-touch-icon.png", contents: png(180) });
            emitFile({ filename: "icon-192.png", contents: png(192) });
            emitFile({ filename: "icon-512.png", contents: png(512) });
          },
        },
        {
          name: "robots",
          teardown: ({ emitFile }) =>
            emitFile({
              filename: "robots.txt",
              contents: `Sitemap: ${new URL("sitemap.xml", homepage)}\n`,
            }),
        },
      ],
    }),
  ],
}));

// Each page inlines only the rules its own HTML matches, so it paints from the HTML alone;
// the full stylesheet still loads, without blocking, for what renders later (popovers, other routes).
function criticalStyles(): PrerenderIntegration {
  return {
    name: "critical-styles",
    async teardown({ pages, outDir, emitFile }) {
      const beasties = new Beasties({
        path: outDir,
        publicPath: homepage.pathname,
        // The full sheet loads from <head> without blocking (media="print", switched to "all" on load).
        // Not at the end of <body>, where Beasties' default puts it: hydrating the body removes it.
        preload: "media",
        // The page's @font-face rules go inline with the rest, and its fonts get a preload, so
        // text paints in Geist Mono and headings in Departure Mono, not a fallback that swaps.
        inlineFonts: true,
        // Rules keyed on the saved wallpaper match nothing at build time (the attribute is set in
        // the browser, before the first paint), so keep them in the critical CSS explicitly.
        allowRules: [/data-wallpaper/],
        preloadFonts: true,
        logLevel: "warn",
        logger: { ...console, warn: warnUnlessRelativeHas },
      });
      await Promise.all(
        pages
          .filter((page) => page.emitted && !page.redirect)
          .map(async (page) =>
            emitFile({
              filename: page.filename,
              contents: await beasties.process(page.html),
            }),
          ),
      );
    },
  };
}

// Beasties' selector engine can't parse relative `:has(> …)`, which ui-sdk uses only for components
// this site doesn't render (calendar, date picker, carousel). Those rules still apply from the full
// sheet, so that one report is noise; every other warning goes through.
function warnUnlessRelativeHas(message: string) {
  const selectors = message.split("\n").slice(1).filter(Boolean);
  const onlyRelativeHas =
    message.startsWith("Could not parse") &&
    selectors.length > 0 &&
    selectors.every((line) => line.includes("(Unmatched selector: ())"));
  if (!onlyRelativeHas) console.warn(message);
}

// Each indexable page's Open Graph card, from its own og:title and og:description, at the path
// its og:image names (src/meta.ts ogImagePath).
const ogArt = (path: string): OgArt =>
  path.startsWith("/work/")
    ? "work"
    : path.startsWith("/open-source")
      ? "open-source"
      : path.startsWith("/writing")
        ? "writing"
        : "home";

function openGraphImages(): PrerenderIntegration {
  const meta = (html: string, property: string) =>
    new RegExp(`<meta property="${property}" content="([^"]*)"`).exec(
      html,
    )?.[1];
  const decode = (text: string) =>
    text
      .replaceAll("&amp;", "&")
      .replaceAll("&quot;", '"')
      .replaceAll("&#39;", "'")
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">");
  return {
    name: "open-graph-images",
    async teardown({ pages, emitFile }) {
      await Promise.all(
        pages.filter(indexable).map(async (page) => {
          const title = decode(meta(page.html, "og:title") ?? author);
          const description = decode(meta(page.html, "og:description") ?? "");
          const url = `${homepage.host}${pagePath(page.path)}`;
          emitFile({
            filename: ogImagePath(page.path),
            contents: await ogImage({
              title,
              description,
              url,
              art: ogArt(page.path),
            }),
          });
        }),
      );
    },
  };
}

// For AI tools (llmstxt.org): each indexable page's Markdown twin beside it, and llms.txt
// (plus llms-full.txt) linking the twins, with the profiles from src/meta.ts.
function markdown(): PrerenderIntegration {
  return {
    name: "markdown",
    async teardown({ pages, emitFile }) {
      const files = pages
        .filter(indexable)
        .toSorted((a, b) => a.path.localeCompare(b.path))
        .map((page) => {
          let head: Record<string, string> = {};
          const content = htmlToMarkdown(page.html, {
            origin: homepage.origin,
            minimal: true,
            tailwind: false,
            frontmatter: { onExtract: (fields) => void (head = fields) },
          });
          const url = markdownPath(page.path);
          emitFile({
            filename: url.slice(homepage.pathname.length),
            contents: content,
          });
          // Strip mdream's nested YAML frontmatter before handing to llms-txt, which parses
          // frontmatter naively line-by-line and synthesizes its own clean flat frontmatter.
          const body = content.replace(/^---\n[\s\S]*?\n---\n*/, "");
          return {
            url,
            content: body,
            title: head["og:title"] ?? page.path,
            metadata: {
              ...(head.description ? { description: head.description } : {}),
              ...(head.author ? { author: head.author } : {}),
            },
          };
        });
      const { llmsTxt, llmsFullTxt } = await generateLlmsTxtArtifacts({
        files,
        siteName: author,
        description: pkg.description,
        origin: homepage.origin,
        generateFull: true,
        sections: [
          {
            title: "Elsewhere",
            links: profiles.map(({ name, url }) => ({
              title: name,
              href: url,
            })),
          },
        ],
      });
      emitFile({ filename: "llms.txt", contents: llmsTxt });
      emitFile({ filename: "llms-full.txt", contents: llmsFullTxt ?? "" });
    },
  };
}

/** A local post whose front-matter says `draft: true`. */
function isDraft(routeFile: string) {
  if (!routeFile.startsWith("/writing/(post)/")) return false;
  try {
    const source = readFileSync(`src/routes${routeFile}.mdx`, "utf8");
    return !published(readFrontmatter(source), false);
  } catch {
    return false;
  }
}

// /writing/feed.xml: published local posts (front-matter read from the MDX files, drafts left
// out) and the external entries from the build-time snapshot.
function writingFeed(): PrerenderIntegration {
  const posts = new URL("./src/routes/writing/(post)/", import.meta.url);
  return {
    name: "writing-feed",
    teardown: ({ emitFile }) => {
      const local = readdirSync(posts)
        .filter((file) => file.endsWith(".mdx"))
        .flatMap((file) => {
          const info = readFrontmatter(
            readFileSync(new URL(file, posts), "utf8"),
          );
          if (!isPostInfo(info) || !published(info, false)) return [];
          const path = pagePath(`/writing/${file.replace(/\.mdx$/, "")}`);
          return [
            {
              title: info.title,
              date: info.date,
              url: new URL(path.slice(1), homepage).href,
              summary: info.description,
            },
          ];
        });
      const external = writing.entries.map((entry) => ({
        title: entry.title,
        date: entry.date,
        url: entry.href,
        summary: entry.description,
      }));
      emitFile({
        filename: "writing/feed.xml",
        contents: atom({
          title: `Writing by ${author}`,
          url: new URL("writing/", homepage).href,
          self: new URL("writing/feed.xml", homepage).href,
          author,
          entries: [...local, ...external],
        }),
      });
    },
  };
}
