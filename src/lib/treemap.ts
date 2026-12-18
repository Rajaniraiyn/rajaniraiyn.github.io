// Squarified treemap layout for upstream contributions: one rect per repo, one per PR inside it.
// d3-hierarchy does the math; this module only shapes the data and returns plain boxes in the
// given virtual size, which the view turns into percentages.
import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";
import type { Pull } from "@/data/upstream";

export const METRICS = {
  pulls: "Merged PRs",
  commits: "Commits",
  additions: "Lines added",
  deletions: "Lines deleted",
} as const;
export type Metric = keyof typeof METRICS;

export type Box = { x: number; y: number; width: number; height: number };
export type RepoBox = Box & {
  repo: string;
  employer: string | undefined;
  value: number;
  count: number;
};
export type Layout = {
  size: { width: number; height: number };
  repos: RepoBox[];
  pulls: Map<Pull, Box>;
};

/** The size a PR counts for. Every PR counts for at least 1, so tiny fixes still get a sliver. */
export const measure = (pull: Pull, metric: Metric) =>
  metric === "pulls" ? 1 : Math.max(pull[metric], 1);

type Node = {
  name: string;
  employer?: string | undefined;
  pull?: Pull;
  children?: Node[];
};

export function layoutTreemap(
  pulls: readonly Pull[],
  metric: Metric,
  size: { width: number; height: number },
): Layout {
  const groups = Map.groupBy(pulls, (pull) => pull.repo);
  const root = hierarchy<Node>({
    name: "",
    children: [...groups].map(([repo, items]) => ({
      name: repo,
      employer: items[0]!.employer,
      children: items.map((pull) => ({ name: pull.url, pull })),
    })),
  })
    .sum((node) => (node.pull ? measure(node.pull, metric) : 0))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  const laid = treemap<Node>()
    .tile(treemapSquarify)
    .size([size.width, size.height])
    .paddingOuter(2)
    .paddingInner(1)
    .round(false)(root);
  const box = (node: { x0: number; y0: number; x1: number; y1: number }) => ({
    x: node.x0,
    y: node.y0,
    width: node.x1 - node.x0,
    height: node.y1 - node.y0,
  });
  return {
    size,
    repos: (laid.children ?? []).map((node) => ({
      ...box(node),
      repo: node.data.name,
      employer: node.data.employer,
      value: node.value ?? 0,
      count: node.children?.length ?? 0,
    })),
    pulls: new Map(laid.leaves().map((leaf) => [leaf.data.pull!, box(leaf)])),
  };
}

/** Wide layouts for wide containers, tall ones for phones: same area, different shape. */
export const WIDE = { width: 960, height: 540 };
export const TALL = { width: 390, height: 560 };

export const formatValue = (value: number, metric: Metric) =>
  `${new Intl.NumberFormat("en", { notation: value >= 10_000 ? "compact" : "standard" }).format(value)} ${
    metric === "pulls"
      ? value === 1
        ? "PR"
        : "PRs"
      : metric === "commits"
        ? value === 1
          ? "commit"
          : "commits"
        : metric === "additions"
          ? "added"
          : "deleted"
  }`;
