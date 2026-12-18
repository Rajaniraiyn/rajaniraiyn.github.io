// Upstream contributions as a spiral: the biggest repo takes its share of the box, the next takes
// its share of what's left at a quarter turn, and so on inward. Pure data here; the view is nested
// flexbox, so the browser does the layout and CSS animates it.
//
// Contributions span orders of magnitude, so area follows a compressed value (√ for counts, log
// for lines) with a floor, so every tile stays big enough to read. Raw numbers stay in the labels.
import type { Pull } from "@/data/upstream";

export const METRICS = {
  pulls: "PRs",
  commits: "Commits",
  additions: "Added",
  deletions: "Deleted",
} as const;
export type Metric = keyof typeof METRICS;

/** How area relates to the metric, said plainly next to the control. */
export const SCALE_NOTE: Record<Metric, string> = {
  pulls: "area ∝ √PRs",
  commits: "area ∝ √commits",
  additions: "area ∝ log lines",
  deletions: "area ∝ log lines",
};

/** The compressed value that sizes a tile. */
export const scaled = (value: number, metric: Metric) =>
  metric === "pulls" || metric === "commits"
    ? Math.sqrt(value)
    : Math.log1p(value);

export type Repo = {
  name: string;
  employer: string | undefined;
  pulls: number;
  commits: number;
  additions: number;
  deletions: number;
  /** The most recently merged PR. */
  latest: Pull;
};

/** Per-repo totals, in the order the snapshot lists them. */
export function repos(pulls: readonly Pull[]): Repo[] {
  return [...Map.groupBy(pulls, (pull) => pull.repo)].map(([name, items]) => ({
    name,
    employer: items[0]!.employer,
    pulls: items.length,
    commits: items.reduce((sum, pull) => sum + pull.commits, 0),
    additions: items.reduce((sum, pull) => sum + pull.additions, 0),
    deletions: items.reduce((sum, pull) => sum + pull.deletions, 0),
    latest: items.reduce((a, b) => (b.merged > a.merged ? b : a)),
  }));
}

const value = (repo: Repo, metric: Metric) => repo[metric];
const FLOOR = 0.25; // of the largest weight: the smallest a tile may be

/** Repos with their weights, largest first: the order they wind into the spiral. */
export function weigh(list: readonly Repo[], metric: Metric) {
  const weighted = list.map((repo) => ({
    repo,
    weight: scaled(value(repo, metric), metric),
  }));
  const floor = Math.max(...weighted.map((entry) => entry.weight), 1) * FLOOR;
  return weighted
    .map((entry) => ({ ...entry, weight: Math.max(entry.weight, floor) }))
    .sort((a, b) => b.weight - a.weight);
}

const compact = new Intl.NumberFormat("en", { notation: "compact" });
const plain = new Intl.NumberFormat("en");
export const formatValue = (number: number, metric: Metric) => {
  const text = (number >= 10_000 ? compact : plain).format(number);
  if (metric === "pulls") return `${text} ${number === 1 ? "PR" : "PRs"}`;
  if (metric === "commits")
    return `${text} ${number === 1 ? "commit" : "commits"}`;
  return metric === "additions" ? `+${text}` : `−${text}`;
};
