import { expect, test } from "bun:test";
import { getAllByRole } from "@testing-library/dom";
import { mount } from "../../../test/dom";
import { PostList } from "./post-list";

test("lists each post as a link with its date", () => {
  const page = mount(() => (
    <PostList
      posts={[
        { href: "/blog/b", title: "B", date: "2026-11-25" },
        { href: "/blog/a", title: "A", date: "2026-11-24" },
      ]}
    />
  ));
  const links = getAllByRole(page, "link");
  expect(
    links.map((link) => [link.textContent, link.getAttribute("href")]),
  ).toEqual([
    ["B", "/blog/b"],
    ["A", "/blog/a"],
  ]);
  expect(page.querySelector("time")?.getAttribute("datetime")).toBe(
    "2026-11-25",
  );
});
