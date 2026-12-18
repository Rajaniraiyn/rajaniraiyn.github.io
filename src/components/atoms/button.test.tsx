import { expect, test } from "bun:test";
import { getByRole } from "@testing-library/dom";
import { createAgent } from "@ui-sdk/solid/agent";
import { createSignal, flush } from "solid-js";
import { mount } from "../../../test/dom";
import { Button, ButtonLink, type ButtonProps } from "./button";

test("runs onClick and is a plain button by default", () => {
  let presses = 0;
  const button = getByRole(
    mount(() => <Button onClick={() => presses++}>Save</Button>),
    "button",
    { name: "Save" },
  );
  expect(button.getAttribute("type")).toBe("button");
  button.click();
  expect(presses).toBe(1);
});

test("variants swap their classes, resolved at build time", () => {
  const [variant, setVariant] =
    createSignal<NonNullable<ButtonProps["variant"]>>("outline");
  const button = getByRole(
    mount(() => <Button variant={variant()}>Save</Button>),
    "button",
  );
  expect(button.className).toContain("border bg-background");
  setVariant("solid");
  flush();
  expect(button.className).toContain("bg-primary text-primary-foreground");
  expect(button.className).not.toContain("bg-background");
  setVariant("ghost");
  flush();
  expect(button.className).not.toContain("bg-primary");
});

test("rendered as a link, it stays a link without a button type", () => {
  const page = mount(() => <ButtonLink href="/feed">Feed</ButtonLink>);
  const link = getByRole(page, "link", { name: "Feed" });
  expect(link.getAttribute("href")).toBe("/feed");
  expect(link.hasAttribute("type")).toBe(false);
  expect(link.className).toContain("inline-flex");
});

test("an agent can find and press it", async () => {
  let presses = 0;
  mount(() => <Button onClick={() => presses++}>Subscribe</Button>);
  const agent = createAgent();
  const components = agent.snapshot().filter((entry) => !entry.offPage);
  for (const entry of components)
    expect(
      entry.label,
      `${entry.component} ${entry.ref} has no name`,
    ).toBeTruthy();
  expect(components.map((entry) => entry.label)).toContain("Subscribe");

  const result = await agent.act({
    steps: [{ ref: "Subscribe", action: "press", args: [] }],
  });
  expect(result.ok, result.error?.message).toBe(true);
  expect(presses).toBe(1);
});
