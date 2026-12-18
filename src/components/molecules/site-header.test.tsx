import { expect, test } from "bun:test";
import { createRouter, memoryHistory } from "@solidjs/router";
import { getByRole, queryByRole } from "@testing-library/dom";
import { mount } from "../../../test/dom";
import { SiteHeader } from "./site-header";

const makeRouter = (initial: string) => {
  const header = () => (
    <SiteHeader
      brand="Rajaniraiyn"
      home="/"
      links={[
        { label: "Home", href: "/" },
        { label: "Feed", href: "/feed" },
      ]}
    />
  );
  return createRouter({
    routes: [
      { path: "/", component: header },
      { path: "/feed", component: header },
    ],
    history: memoryHistory(initial),
  });
};

test("leaves the brand slot open on home so the hero identity docks into it", () => {
  const Router = makeRouter("/");
  const page = mount(() => <Router>{(route) => route.children}</Router>);

  expect(queryByRole(page, "link", { name: "Rajaniraiyn" })).toBeNull();
  expect(page.querySelector(".vt-author")).toBeNull();
  expect(page.querySelector(".vt-avatar")).toBeNull();

  const nav = getByRole(page, "navigation", { name: "Primary" });
  expect(
    getByRole(nav, "link", { name: "Home" }).getAttribute("aria-current"),
  ).toBe("page");
  expect(
    getByRole(nav, "link", { name: "Feed" }).hasAttribute("aria-current"),
  ).toBe(false);
});

test("renders view-transitioned brand and avatar on inner routes", () => {
  const Router = makeRouter("/feed");
  const page = mount(() => <Router>{(route) => route.children}</Router>);

  const brand = getByRole(page, "link", { name: "Rajaniraiyn" });
  expect(brand.getAttribute("href")).toBe("/");
  expect(brand.querySelector(".vt-author")?.textContent).toBe("Rajaniraiyn");
  expect(brand.querySelector("img.vt-avatar")).not.toBeNull();

  const nav = getByRole(page, "navigation", { name: "Primary" });
  expect(
    getByRole(nav, "link", { name: "Feed" }).getAttribute("aria-current"),
  ).toBe("page");
});
