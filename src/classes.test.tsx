import { expect, test } from "bun:test";
import { getByRole } from "@testing-library/dom";
import { cn } from "@site/cn";
import { Toggle } from "@ui-sdk/solid/toggle";
import { createSignal, flush } from "solid-js";
import { mount } from "../test/dom";

test("a conflicting conditional class resolves at build time and stays reactive", () => {
  const [big, setBig] = createSignal(false);
  const page = mount(() => <div class={["m-1 p-2", { "p-4": big() }]} />);
  const div = page.firstElementChild!;
  expect(div.className).toBe("m-1 p-2");
  setBig(true);
  flush();
  expect(div.className).toBe("m-1 p-4");
});

test("cn() in a ui-sdk class function follows the component's state", () => {
  const page = mount(() => (
    <Toggle class={(state) => cn("m-1 p-2", state.pressed && "p-4")}>
      Bold
    </Toggle>
  ));
  const button = getByRole(page, "button", { name: "Bold" });
  expect(button.className).toBe("m-1 p-2");
  button.click();
  flush();
  expect(button.getAttribute("aria-pressed")).toBe("true");
  expect(button.className).toBe("m-1 p-4");
});
