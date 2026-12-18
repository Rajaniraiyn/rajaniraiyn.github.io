import { describe, expect, test } from "bun:test";
import { stones } from "./engine";

const column = { left: 100, right: 900 };
const ledge = (top: number) => ({ top, left: 100, right: 900 });

describe("stones", () => {
  test("leaves gaps a jump can clear alone", () => {
    expect(stones([ledge(100), ledge(250)], 400, column)).toEqual([]);
  });

  test("splits a tall gap into steps no taller than a jump, zigzagging", () => {
    const placed = stones([ledge(100)], 1000, column);
    const tops = [1000, ...placed.map((stone) => stone.top), 100];
    for (let index = 1; index < tops.length; index++)
      expect(tops[index - 1]! - tops[index]!).toBeLessThanOrEqual(160);
    expect(Math.abs(placed[0]!.left - placed[1]!.left)).toBe(96);
  });

  test("rises from the ledge below the gap", () => {
    const [first] = stones(
      [ledge(100), { top: 500, left: 600, right: 800 }],
      560,
      column,
    );
    expect(first!.left).toBeGreaterThanOrEqual(500);
  });
});
