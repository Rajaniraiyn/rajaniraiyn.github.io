// Squarified treemap layout for upstream contributions. d3-hierarchy does the math; this module
// shapes the data and returns plain tiles in a virtual box, which the view turns into percentages.
//
// Contributions span orders of magnitude (one repo has 46 PRs and thousands of lines, others one
// small fix), so tiles are sized by a compressed value: √ for counts, log for line counts, with a
// floor so every tile stays big enough to read and hover. The raw numbers stay in labels and
// tooltips. Small one-PR repos fold into one "Other" tile.
import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";
import type { Pull } from "@/data/upstream";

/** The metrics, by their short control labels (the scale note under the map spells them out). */
export const METRICS = {
  pulls: "PRs",
  commits: "Commits",
  additions: "Added",
  deletions: "Deleted",
} as const;
export type Metric = keyof typeof METRICS;

/** How tiles are sized for a metric, said plainly under the map. */
export const SCALE_NOTE: Record<Metric, string> = {
  pulls: "Area by √ merged PRs",
  commits: "Area by √ commits",
  additions: "Area by log of lines added",
  deletions: "Area by log of lines deleted",
};

export const raw = (pull: Pull, metric: Metric) =>
  metric === "pulls" ? 1 : pull[metric];

/** The compressed value that sizes a tile. */
export const scaled = (value: number, metric: Metric) =>
  metric === "pulls" || metric === "commits"
    ? Math.sqrt(value)
    : Math.log1p(value);

export type Size = { width: number; height: number };
export type Box = { x: number; y: number; width: number; height: number };
export type Tile = Box & {
  /** Stable across metrics: the repo name, `other`, or the PR's URL. */
  key: string;
  label: string;
  employer: string | undefined;
  /** The raw total for the metric. */
  value: number;
  pulls: readonly Pull[];
  /** Set on a single PR's tile. */
  pull?: Pull;
};

export const OTHER = "other";
const FLOOR = 0.35; // of the largest tile's weight: the smallest a tile may be
const CAP = 0.3; // the largest share of the area one tile may take

/** Floors small weights and caps large ones, so no tile is a sliver and none swallows the rest. */
export function balance(weights: readonly number[]) {
  const floor = Math.max(...weights, 1) * FLOOR;
  const result = weights.map((weight) => Math.max(weight, floor));
  if (result.length * CAP < 1) return result; // too few tiles for a cap to mean anything
  for (let pass = 0; pass < result.length; pass++) {
    const sum = result.reduce((total, weight) => total + weight, 0);
    let capped = false;
    for (const [index, weight] of result.entries()) {
      const others = sum - weight;
      const limit = (CAP / (1 - CAP)) * others;
      if (weight > limit + 1e-9) {
        result[index] = limit;
        capped = true;
      }
    }
    if (!capped) break;
  }
  return result;
}

function layout(
  items: readonly Omit<Tile, keyof Box>[],
  metric: Metric,
  size: Size,
  origin = { x: 0, y: 0 },
): Tile[] {
  const weights = balance(items.map((item) => scaled(item.value, metric)));
  const root = hierarchy<{ index?: number; children?: { index: number }[] }>({
    children: items.map((_, index) => ({ index })),
  })
    .sum((node) => (node.index === undefined ? 0 : weights[node.index]!))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  return treemap<{ index?: number }>()
    .tile(treemapSquarify)
    .size([size.width, size.height])
    .paddingInner(3)
    .round(false)(root)
    .leaves()
    .map((leaf) => ({
      ...items[leaf.data.index!]!,
      x: origin.x + leaf.x0,
      y: origin.y + leaf.y0,
      width: leaf.x1 - leaf.x0,
      height: leaf.y1 - leaf.y0,
    }));
}

const total = (pulls: readonly Pull[], metric: Metric) =>
  pulls.reduce((sum, pull) => sum + raw(pull, metric), 0);

/** One tile per repo; one-PR repos fold into "Other" when there are three or more. */
export function repoTiles(
  pulls: readonly Pull[],
  metric: Metric,
  size: Size,
  origin = { x: 0, y: 0 },
) {
  const groups = [...Map.groupBy(pulls, (pull) => pull.repo)];
  const single = groups.filter(([, items]) => items.length === 1);
  const fold = single.length >= 3;
  const items = groups
    .filter(([, items]) => !fold || items.length > 1)
    .map(([repo, items]) => ({
      key: repo,
      label: repo,
      employer: items[0]!.employer,
      value: total(items, metric),
      pulls: items,
    }));
  if (fold) {
    const others = single.flatMap(([, items]) => items);
    items.push({
      key: OTHER,
      label: `Other (${single.length} repos)`,
      employer: undefined,
      value: total(others, metric),
      pulls: others,
    });
  }
  return layout(items, metric, size, origin);
}

export type Region = Box & { label: string };
const EMPLOYER_SHARE = 0.24; // of the box, for employer open source
const GAP = 18; // between the regions, room for the employer label

/**
 * The top level: community repos fill the box; employer open source, when shown, gets its own
 * region (a column on wide boxes, a band on tall ones) instead of competing for area.
 */
export function overview(pulls: readonly Pull[], metric: Metric, size: Size) {
  const community = pulls.filter((pull) => !pull.employer);
  const employer = pulls.filter((pull) => pull.employer);
  if (!employer.length)
    return {
      tiles: repoTiles(community, metric, size),
      regions: [] as Region[],
    };
  const wide = size.width > size.height;
  const main = wide
    ? { width: size.width * (1 - EMPLOYER_SHARE) - GAP, height: size.height }
    : { width: size.width, height: size.height * (1 - EMPLOYER_SHARE) - GAP };
  const side = wide
    ? {
        x: main.width + GAP,
        y: 0,
        width: size.width - main.width - GAP,
        height: size.height,
      }
    : {
        x: 0,
        y: main.height + GAP,
        width: size.width,
        height: size.height - main.height - GAP,
      };
  return {
    tiles: [
      ...repoTiles(community, metric, main),
      ...repoTiles(employer, metric, side, side),
    ],
    regions: [{ ...side, label: employer[0]!.employer! }],
  };
}

/** One tile per PR: the zoomed-in view of a repo (or of "Other"). */
export function pullTiles(pulls: readonly Pull[], metric: Metric, size: Size) {
  return layout(
    pulls.map((pull) => ({
      key: pull.url,
      label: pull.title,
      employer: pull.employer,
      value: raw(pull, metric),
      pulls: [pull],
      pull,
    })),
    metric,
    size,
  );
}

/** Wide layouts for wide containers, tall ones for phones. */
export const WIDE: Size = { width: 960, height: 420 };
export const TALL: Size = { width: 390, height: 520 };

const compact = new Intl.NumberFormat("en", { notation: "compact" });
const plain = new Intl.NumberFormat("en");
export const formatValue = (value: number, metric: Metric) => {
  const number = (value >= 10_000 ? compact : plain).format(value);
  if (metric === "pulls") return `${number} ${value === 1 ? "PR" : "PRs"}`;
  if (metric === "commits")
    return `${number} ${value === 1 ? "commit" : "commits"}`;
  return `${number} ${metric === "additions" ? "added" : "deleted"}`;
};
