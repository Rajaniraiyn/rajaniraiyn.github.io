import { describe, expect, test } from "bun:test";
import type { Pull } from "@/data/upstream";
import { repos, scaled, weigh } from "./spiral";

const pull = (repo: string, number: number, additions: number): Pull => ({
  repo,
  number,
  title: `PR ${number}`,
  url: `https://github.com/${repo}/pull/${number}`,
  merged: `2026-01-${String(number).padStart(2, "0")}`,
  additions,
  deletions: 0,
  commits: 2,
});

describe("spiral", () => {
  const list = repos([
    ...Array.from({ length: 16 }, (_, index) => pull("a/big", index + 1, 900)),
    pull("b/one", 1, 1),
  ]);

  test("totals each repo and finds its latest PR", () => {
    const big = list.find((repo) => repo.name === "a/big")!;
    expect(big).toMatchObject({ pulls: 16, commits: 32, additions: 14_400 });
    expect(big.latest.number).toBe(16);
  });

  test("compresses: √ for counts, log for lines", () => {
    expect(scaled(16, "pulls")).toBe(4);
    expect(scaled(0, "additions")).toBe(0);
  });

  test("orders largest first, with a floor under small repos", () => {
    const [first, second] = weigh(list, "pulls");
    expect(first!.repo.name).toBe("a/big");
    expect(second!.weight).toBeGreaterThanOrEqual(first!.weight * 0.25);
  });
});
