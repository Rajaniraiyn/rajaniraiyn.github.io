import { expect, test } from "bun:test";
import { markdownPath, pagePath } from "./meta";

// GitHub Pages redirects `/blog` to `/blog/`: the prerender (`/blog`) and the browser (`/blog/`)
// must derive the same URL, or the head's tags (keyed by href) stop matching and duplicate.
test("a page's URL is its directory form, whichever way it is spelled", () => {
  expect(pagePath("/")).toBe("/");
  expect(pagePath("/blog")).toBe("/blog/");
  expect(pagePath("/blog/")).toBe("/blog/");
});

test("the Markdown twin is the directory's index.html.md", () => {
  expect(markdownPath("/")).toBe("/index.html.md");
  expect(markdownPath("/blog")).toBe("/blog/index.html.md");
  expect(markdownPath("/blog/")).toBe("/blog/index.html.md");
});
