// Site data the build reads too: no asset imports, so vite.config.ts can import it (site.ts can't).

export const author = "Rajaniraiyn Rajagiri";
export const alternateNames = ["Raj", "Rajaniraiyn", "Raj Rajagiri"];
export const handle = "@rajaniraiyn";
export const email = "rajaniraiyn@gmail.com";
export const jobTitle = "Software Engineer";
// Just the name: the description says what I do, and a tagline in the title reads like an ad.
export const title = "Raj (Rajaniraiyn Rajagiri)";

// The same person elsewhere: `sameAs` in the JSON-LD, the `rel="me"` links, llms.txt.
export const profiles = [
  { name: "GitHub", url: "https://github.com/rajaniraiyn" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/rajaniraiyn/" },
  { name: "X", url: "https://x.com/rajaniraiyn", handle },
  { name: "crates.io", url: "https://crates.io/users/Rajaniraiyn" },
  { name: "npm", url: "https://www.npmjs.com/~rajaniraiyn" },
  { name: "DEV", url: "https://dev.to/rajaniraiyn" },
];

// GitHub Pages serves every page as a directory (`/blog` redirects to `/blog/`), so that is its URL:
// canonical, og:url, the sitemap and the head's keys agree between the prerender and the browser.
export const pagePath = (pathname: string) => pathname.replace(/\/?$/, "/");

// A page's Open Graph card, drawn at build (scripts/og-image.ts): `og/work-abacus.png`.
export const ogImagePath = (pathname: string) =>
  `og/${pagePath(pathname).split("/").filter(Boolean).join("-") || "home"}.png`;

// A page's Markdown twin (llmstxt.org): a directory's `index.html.md`.
export const markdownPath = (pathname: string) =>
  `${pagePath(pathname)}index.html.md`;
