import { describe, expect, test } from "bun:test";
import type { Pull } from "@/data/upstream";
import { layoutTreemap, measure } from "./treemap";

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

describe("layoutTreemap", () => {
  const pulls = [
    pull("a/big", 1, 900),
    pull("a/big", 2, 100),
    pull("b/small", 3, 0),
  ];

  test("sizes repos by the metric and fills the box", () => {
    const layout = layoutTreemap(pulls, "additions", {
      width: 100,
      height: 100,
    });
    const [big, small] = layout.repos;
    expect(big!.repo).toBe("a/big");
    expect(big!.value).toBe(1000);
    expect(small!.value).toBe(1);
    expect(layout.pulls.size).toBe(3);
  });

  test("counts every PR as one for merged PRs, and empty diffs as one", () => {
    expect(measure(pulls[0]!, "pulls")).toBe(1);
    expect(measure(pulls[2]!, "additions")).toBe(1);
  });
});
