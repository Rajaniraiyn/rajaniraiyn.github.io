// Site data the build reads too: no asset imports, so vite.config.ts can import it (site.ts can't).

export const author = "Rajaniraiyn";

// The same person elsewhere: `sameAs` in the home page's JSON-LD, its `rel="me"` links, llms.txt.
export const profiles = [
  { name: "GitHub", url: "https://github.com/Rajaniraiyn" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/rajaniraiyn" },
  { name: "X", url: "https://x.com/rajaniraiyn", handle: "@rajaniraiyn" },
  { name: "YouTube", url: "https://www.youtube.com/@rajaniraiyn" },
  { name: "DEV", url: "https://dev.to/rajaniraiyn" },
];

// A page's Markdown twin (llmstxt.org): its URL plus `.md`, `index.html.md` for a directory.
export const markdownPath = (pathname: string) =>
  `${pathname.endsWith("/") ? `${pathname}index.html` : pathname}.md`;
