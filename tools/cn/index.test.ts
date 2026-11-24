import { expect, test } from "bun:test";
import { cn } from "./index.ts";

test("joins like Solid's class arrays and objects", () => {
  expect(
    cn("a", false, null, undefined, "", ["b", ["c"]], {
      d: true,
      e: 0,
      "f g": 1,
    }),
  ).toBe("a b c d f g");
  expect(cn()).toBe("");
});
