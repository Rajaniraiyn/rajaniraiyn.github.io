import tailwind from "@tailwindcss/vite";
import { generateLlmsTxtArtifacts } from "@mdream/js/llms-txt";
import Beasties from "beasties";
import { getCompatibleVersions } from "baseline-browser-mapping";
import solid from "@solidjs/vite-plugin";
import { DEFAULT_EXTENSIONS, fileRoutes } from "filesystem-routing/vite";
import { indexable, type PrerenderIntegration } from "prerender-crawler";
import { prerender, sitemap } from "prerender-crawler/vite";
import { htmlToMarkdown } from "mdream";
import { defineConfig, loadEnv } from "vite";
import * as pkg from "./package.json" with { type: "json" };
import { cn } from "@site/cn/vite";
import { mdx } from "@site/mdx/vite";
import { COMPANIES } from "./src/data/companies.ts";
import { author, blogEnabled, markdownPath, profiles } from "./src/meta.ts";

const homepage = new URL(pkg.homepage);
// Baseline widely available as of today: Vite's default is a fixed 2023 snapshot. Advances when the package updates.
const target = getCompatibleVersions()
  .filter(({ browser }) => !browser.endsWith("_android"))
  .map(
    ({ browser, version }) =>
      (browser === "safari_ios" ? "ios" : browser) + version,
  );

// Pages rendered with `<time datetime="YYYY-MM-DD">` (blog posts) feed `lastmod` into the sitemap.
const postDate = (html: string) =>
  /<time\b[^>]*\bdatetime="(\d{4}-\d{2}-\d{2})"/.exec(html)?.[1];

export default defineConfig(({ mode }) => ({
  base: homepage.pathname,
  build: { target },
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
        ...(blogEnabled(loadEnv(mode, process.cwd())) ? ["/feed"] : []),
        { path: "/404", filename: "404.html" },
      ],
      integrations: [
        criticalStyles(),
        sitemap({
          hostname: homepage.origin,
          trailingSlash: true,
          entry(page) {
            const lastmod = postDate(page.html);
            return lastmod ? { lastmod } : undefined;
          },
        }),
        markdown(),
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
        logLevel: "warn",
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
