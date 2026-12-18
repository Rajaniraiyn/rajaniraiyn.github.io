import { expect, test } from "bun:test";
import { getAllByRole, getByRole } from "@testing-library/dom";
import { flush } from "solid-js";
import type { FeedItem } from "@/data/feed";
import { mount } from "../../../test/dom";
import { FeedList } from "./feed-list";

const sample: readonly FeedItem[] = [
  {
    kind: "post",
    title: "Local note",
    date: "2026-11-24",
    href: "/feed/local-note",
    description: "Written in MDX.",
  },
  {
    kind: "article",
    title: "DEV.to write-up",
    date: "2026-04-28",
    href: "https://dev.to/rajaniraiyn/example",
    source: "dev.to",
    readingMinutes: 5,
  },
  {
    kind: "video",
    title: "JS Engines",
    date: "2024-09-09",
    youtubeId: "7ISPu5t40M0",
    href: "https://dev.to/rajaniraiyn/video",
  },
  {
    kind: "image",
    title: "Desk sketch",
    date: "2026-03-01",
    src: "/sketch.avif",
    alt: "Minimal ink sketch",
    width: 800,
    height: 450,
    caption: "Drawn on paper.",
  },
];

test("renders posts, external articles, YouTube facade, and images in a clean timeline", () => {
  const page = mount(() => <FeedList items={sample} />);

  expect(getAllByRole(page, "listitem")).toHaveLength(4);
  expect(
    getByRole(page, "link", { name: "Local note" }).getAttribute("href"),
  ).toBe("/feed/local-note");
  expect(
    getByRole(page, "link", { name: "DEV.to write-up" }).getAttribute("href"),
  ).toBe("https://dev.to/rajaniraiyn/example");

  // YouTube starts as a static poster link and swaps to an iframe on click.
  expect(page.querySelector("iframe")).toBeNull();
  const play = getByRole(page, "link", { name: "Play video: JS Engines" });
  const error = console.error;
  console.error = () => {};
  try {
    play.click();
    flush();
  } finally {
    console.error = error;
  }
  expect(page.querySelector("iframe")?.getAttribute("src")).toContain(
    "https://www.youtube-nocookie.com/embed/7ISPu5t40M0",
  );
});
