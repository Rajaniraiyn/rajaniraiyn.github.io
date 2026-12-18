import { describe, expect, test } from "bun:test";
import type { UpstreamPull, UpstreamRepo } from "@/data/upstream";
import { groups, layout, scaled, spiral, squarify } from "./upstream-layout";

const box = { x: 0, y: 0, width: 200, height: 100 };
const area = (rect: { width: number; height: number }) =>
  rect.width * rect.height;
const pull = (repo: string, number: number): UpstreamPull => ({
  repo,
  number,
  additions: 10,
  deletions: 0,
  commits: 1,
  merged: "2026-01-01",
});
const repo = (name: string, count: number): UpstreamRepo => ({
  name,
  pulls: Array.from({ length: count }, (_, index) => pull(name, index)),
});

describe("upstream layout", () => {
  test("compresses: √ for counts, log for lines", () => {
    expect(scaled(16, "pulls")).toBe(4);
    expect(scaled(0, "additions")).toBe(0);
  });

  test("the spiral and the treemap both fill the box exactly", () => {
    for (const rects of [
      spiral([5, 3, 2, 1], box),
      squarify([5, 3, 2, 1], box),
    ]) {
      expect(rects.reduce((sum, rect) => sum + area(rect), 0)).toBeCloseTo(
        area(box),
      );
      expect(area(rects[0]!)).toBeCloseTo((5 / 11) * area(box));
    }
  });

  test("one tile per repo, and every PR gets a cell", () => {
    const tiles = groups([repo("a/big", 20), repo("b/mid", 3), repo("c/x", 1)]);
    expect(tiles.map((tile) => tile.label)).toEqual(["big", "mid", "x"]);
    const { cells } = layout(tiles, "pulls", box);
    expect(cells.size).toBe(24);
    for (const cell of cells.values()) expect(area(cell)).toBeGreaterThan(0);
  });
});
