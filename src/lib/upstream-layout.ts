// Layout for the upstream map: repos as a spiral of rectangles (the biggest takes its share of the
// box, the next its share of what's left a quarter turn on), each packed with one cell per PR by
// a squarified treemap. Everything is plain numbers in a virtual box; the view scales it.
//
// Contributions span orders of magnitude, so areas follow a compressed value (√ for counts, log
// for lines) with a floor, and every PR stays visible. Raw numbers stay in labels and tooltips.
import type { UpstreamPull, UpstreamRepo } from "@/data/upstream";

export const METRICS = {
  pulls: "PRs",
  commits: "Commits",
  additions: "Added",
  deletions: "Deleted",
} as const;
export type Metric = keyof typeof METRICS;

export const SCALE_NOTE: Record<Metric, string> = {
  pulls: "area ∝ √PRs",
  commits: "area ∝ √commits",
  additions: "area ∝ log lines added",
  deletions: "area ∝ log lines deleted",
};

export const value = (pull: UpstreamPull, metric: Metric) =>
  metric === "pulls" ? 1 : pull[metric];
export const total = (pulls: readonly UpstreamPull[], metric: Metric) =>
  pulls.reduce((sum, pull) => sum + value(pull, metric), 0);

/** The compressed value that sizes an area. */
export const scaled = (amount: number, metric: Metric) =>
  metric === "pulls" || metric === "commits"
    ? Math.sqrt(amount)
    : Math.log1p(amount);

export type Rect = { x: number; y: number; width: number; height: number };

/** Raises small weights to a share of the largest, so nothing shrinks to a sliver. */
export function floored(weights: readonly number[], floor: number) {
  const least = Math.max(...weights, 0) * floor;
  return weights.map((weight) => Math.max(weight, least, 1e-6));
}

/**
 * The spiral: each weight takes its share of the remaining box, cut from one side, and the side
 * turns a quarter each time, starting across the long side.
 */
export function spiral(weights: readonly number[], box: Rect): Rect[] {
  const rects: Rect[] = [];
  let rest = { ...box };
  let remaining = weights.reduce((sum, weight) => sum + weight, 0);
  const start = box.width >= box.height ? 0 : 1;
  weights.forEach((weight, index) => {
    if (index === weights.length - 1) {
      rects.push(rest);
      return;
    }
    const share = weight / remaining;
    remaining -= weight;
    const side = (start + index) % 4; // left, top, right, bottom
    if (side % 2 === 0) {
      const width = rest.width * share;
      const x = side === 0 ? rest.x : rest.x + rest.width - width;
      rects.push({ x, y: rest.y, width, height: rest.height });
      rest = {
        ...rest,
        x: side === 0 ? rest.x + width : rest.x,
        width: rest.width - width,
      };
    } else {
      const height = rest.height * share;
      const y = side === 1 ? rest.y : rest.y + rest.height - height;
      rects.push({ x: rest.x, y, width: rest.width, height });
      rest = {
        ...rest,
        y: side === 1 ? rest.y + height : rest.y,
        height: rest.height - height,
      };
    }
  });
  return rects;
}

const worst = (row: readonly number[], side: number) => {
  const sum = row.reduce((total, area) => total + area, 0);
  const max = Math.max(...row);
  const min = Math.min(...row);
  return Math.max(
    (side * side * max) / (sum * sum),
    (sum * sum) / (side * side * min),
  );
};

/** Squarified treemap (Bruls, Huizing and van Wijk): rects in the weights' order. */
export function squarify(weights: readonly number[], box: Rect): Rect[] {
  const sum = weights.reduce((total, weight) => total + weight, 0);
  if (!weights.length || sum <= 0) return [];
  const order = weights
    .map((weight, index) => ({
      index,
      area: (weight / sum) * box.width * box.height,
    }))
    .sort((a, b) => b.area - a.area);
  const rects: Rect[] = new Array(weights.length);
  let rest = { ...box };
  let row: typeof order = [];
  const place = () => {
    const area = row.reduce((total, item) => total + item.area, 0);
    const horizontal = rest.width >= rest.height; // lay the row along the short side
    const thickness = horizontal ? area / rest.height : area / rest.width;
    let offset = 0;
    for (const item of row) {
      const length = item.area / thickness;
      rects[item.index] = horizontal
        ? { x: rest.x, y: rest.y + offset, width: thickness, height: length }
        : { x: rest.x + offset, y: rest.y, width: length, height: thickness };
      offset += length;
    }
    rest = horizontal
      ? { ...rest, x: rest.x + thickness, width: rest.width - thickness }
      : { ...rest, y: rest.y + thickness, height: rest.height - thickness };
    row = [];
  };
  for (const item of order) {
    const side = Math.min(rest.width, rest.height);
    const areas = row.map((entry) => entry.area);
    if (row.length && worst([...areas, item.area], side) > worst(areas, side))
      place();
    row.push(item);
  }
  if (row.length) place();
  return rects;
}

/** A tile on the map: one repo, or the small projects together. */
export type Group = {
  key: string;
  label: string;
  employer?: string;
  repos: readonly UpstreamRepo[];
  pulls: readonly UpstreamPull[];
};

export const MINOR_KEY = "smaller-projects";

/** Repos as tiles, biggest first by PR count, with the minor ones folded into one tile. */
export function groups(repos: readonly UpstreamRepo[]): Group[] {
  const minor = repos.filter((repo) => repo.minor);
  const tiles: Group[] = repos
    .filter((repo) => !repo.minor)
    .map((repo) => ({
      key: repo.name,
      label: repo.name.split("/")[1]!,
      ...(repo.employer ? { employer: repo.employer } : {}),
      repos: [repo],
      pulls: repo.pulls,
    }));
  if (minor.length)
    tiles.push({
      key: MINOR_KEY,
      label: `${minor.length} small projects`,
      repos: minor,
      pulls: minor.flatMap((repo) => repo.pulls),
    });
  return tiles;
}

export type Layout = {
  groups: { group: Group; rect: Rect }[];
  cells: Map<UpstreamPull, Rect>;
};

const GAP = 6; // between tiles
const INSET = 3; // from a tile's edge to its cells

/** The map in a box: tiles in spiral order (largest by PR count first), cells packed inside. */
export function layout(
  tiles: readonly Group[],
  metric: Metric,
  box: Rect,
): Layout {
  const weights = floored(
    tiles.map((group) => scaled(total(group.pulls, metric), metric)),
    0.12,
  );
  const rects = spiral(weights, box);
  const cells = new Map<UpstreamPull, Rect>();
  const placed = tiles.map((group, index) => {
    const outer = rects[index]!;
    const rect = {
      x: outer.x + GAP / 2,
      y: outer.y + GAP / 2,
      width: Math.max(outer.width - GAP, 0),
      height: Math.max(outer.height - GAP, 0),
    };
    const inner = {
      x: rect.x + INSET,
      y: rect.y + INSET,
      width: Math.max(rect.width - INSET * 2, 0),
      height: Math.max(rect.height - INSET * 2, 0),
    };
    const pullWeights = floored(
      group.pulls.map((pull) => scaled(value(pull, metric), metric)),
      0.08,
    );
    squarify(pullWeights, inner).forEach((cell, at) =>
      cells.set(group.pulls[at]!, cell),
    );
    return { group, rect };
  });
  return { groups: placed, cells };
}

/** What a PR's shade shows: the metric itself, or for PRs (all one size) the lines it changed. */
const intensity = (pull: UpstreamPull, metric: Metric) =>
  metric === "pulls"
    ? Math.log1p(pull.additions + pull.deletions)
    : scaled(value(pull, metric), metric);

/** Five shades, cut at quantiles over every PR, so each step holds about a fifth of them. */
export function shader(pulls: readonly UpstreamPull[], metric: Metric) {
  const sorted = pulls
    .map((pull) => intensity(pull, metric))
    .sort((a, b) => a - b);
  const cut = [0.2, 0.4, 0.6, 0.8].map(
    (q) => sorted[Math.floor(q * (sorted.length - 1))] ?? 0,
  );
  return (pull: UpstreamPull) => {
    const amount = intensity(pull, metric);
    return 1 + cut.filter((edge) => amount > edge).length;
  };
}

const compact = new Intl.NumberFormat("en", { notation: "compact" });
const plain = new Intl.NumberFormat("en");
export const formatValue = (amount: number, metric: Metric) => {
  const text = (amount >= 10_000 ? compact : plain).format(amount);
  if (metric === "pulls") return `${text} ${amount === 1 ? "PR" : "PRs"}`;
  if (metric === "commits")
    return `${text} ${amount === 1 ? "commit" : "commits"}`;
  return metric === "additions" ? `+${text}` : `−${text}`;
};
