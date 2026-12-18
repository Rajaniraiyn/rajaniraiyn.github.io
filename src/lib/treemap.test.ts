import { describe, expect, test } from "bun:test";
import type { Pull } from "@/data/upstream";
import {
  balance,
  OTHER,
  overview,
  pullTiles,
  repoTiles,
  scaled,
} from "./treemap";

const pull = (repo: string, number: number, additions: number): Pull => ({
  repo,
  number,
  title: `PR ${number}`,
  url: `https://github.com/${repo}/pull/${number}`,
  merged: "2026-01-01",
  additions,
  deletions: 0,
  commits: 1,
});
const size = { width: 100, height: 100 };
const area = (tile: { width: number; height: number }) =>
  tile.width * tile.height;

describe("treemap", () => {
  const big = Array.from({ length: 40 }, (_, index) =>
    pull("a/big", index, 5000),
  );
  const pulls = [
    ...big,
    pull("b/mid", 1, 10),
    pull("b/mid", 2, 10),
    pull("c/one", 3, 1),
    pull("d/one", 4, 1),
    pull("e/one", 5, 1),
  ];

  test("compresses: √ for counts, log for lines", () => {
    expect(scaled(16, "pulls")).toBe(4);
    expect(scaled(0, "additions")).toBe(0);
  });

  test("folds three or more one-PR repos into Other, keeping raw totals", () => {
    const tiles = repoTiles(pulls, "pulls", size);
    const byKey = new Map(tiles.map((tile) => [tile.key, tile]));
    expect([...byKey.keys()].sort()).toEqual(["a/big", "b/mid", OTHER]);
    expect(byKey.get("a/big")!.value).toBe(40);
    expect(byKey.get(OTHER)!.pulls).toHaveLength(3);
  });

  test("keeps small tiles readable next to a dominant one", () => {
    const [largest, , smallest] = repoTiles(pulls, "additions", size);
    expect(area(smallest!) / area(largest!)).toBeGreaterThan(0.05);
  });

  test("caps any one tile at about 30% of the area", () => {
    const weights = balance([100, 1, 1, 1, 1]);
    const sum = weights.reduce((a, b) => a + b, 0);
    expect(weights[0]! / sum).toBeLessThanOrEqual(0.3 + 1e-9);
  });

  test("gives employer open source its own region", () => {
    const work = { ...pull("x/bot", 9, 99999), employer: "X" };
    const { tiles, regions } = overview([...pulls, work], "additions", {
      width: 200,
      height: 100,
    });
    expect(regions).toHaveLength(1);
    const bot = tiles.find((tile) => tile.key === "x/bot")!;
    expect(bot.x).toBeGreaterThanOrEqual(regions[0]!.x);
    for (const tile of tiles.filter((tile) => !tile.employer))
      expect(tile.x + tile.width).toBeLessThanOrEqual(regions[0]!.x);
  });

  test("lays out one tile per PR when zoomed in", () => {
    expect(pullTiles(big, "additions", size)).toHaveLength(40);
  });
});
