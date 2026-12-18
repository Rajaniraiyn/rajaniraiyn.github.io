import { describe, expect, test } from "bun:test";
import { atom, published } from "./writing";

describe("writing", () => {
  test("drafts are left out of production builds only", () => {
    const draft = { title: "T", date: "2026-01-01", draft: true };
    expect(published(draft, false)).toBe(false);
    expect(published(draft, true)).toBe(true);
    expect(published({ title: "T", date: "2026-01-01" }, false)).toBe(true);
  });

  test("the Atom feed escapes text and lists newest first", () => {
    const xml = atom({
      title: "Writing",
      url: "https://example.com/writing/",
      self: "https://example.com/writing/feed.xml",
      author: "A",
      entries: [
        { title: "Old", date: "2023-01-01", url: "https://a/1" },
        { title: "New <b> & co", date: "2026-01-01", url: "https://a/2" },
      ],
    });
    expect(xml).toContain("<title>New &lt;b&gt; &amp; co</title>");
    expect(xml.indexOf("New")).toBeLessThan(xml.indexOf("Old"));
    expect(xml).toContain("<updated>2026-01-01T00:00:00Z</updated>");
  });
});
