// Site data the build reads too: no asset imports, so vite.config.ts can import it (site.ts can't).

export const author = "Rajaniraiyn";
export const email = "rajaniraiyn@gmail.com";
export const location = "Tamil Nadu, India";

// The same person elsewhere: `sameAs` in the home page's JSON-LD, its `rel="me"` links, llms.txt.
export const profiles = [
  { name: "GitHub", url: "https://github.com/Rajaniraiyn" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/rajaniraiyn" },
  { name: "X", url: "https://x.com/rajaniraiyn", handle: "@rajaniraiyn" },
  { name: "YouTube", url: "https://www.youtube.com/@rajaniraiyn" },
  { name: "DEV", url: "https://dev.to/rajaniraiyn" },
];

// GitHub Pages serves every page as a directory (`/blog` redirects to `/blog/`), so that is its URL:
// canonical, og:url, the sitemap and the head's keys agree between the prerender and the browser.
export const pagePath = (pathname: string) => pathname.replace(/\/?$/, "/");

// A page's Markdown twin (llmstxt.org): a directory's `index.html.md`.
export const markdownPath = (pathname: string) =>
  `${pagePath(pathname)}index.html.md`;
