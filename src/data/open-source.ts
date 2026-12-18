import snapshot from "./open-source.json";
import { explorations, projects } from "./projects";

export type Repo = (typeof snapshot.repos)[number];
export type Upstream = (typeof snapshot.upstream)[number];

// Repos that are experiments rather than products: they join the lab, not the project archive.
const EXPERIMENTS = new Set([
  "upm",
  "semantic_cache",
  "rstack",
  "opentui-browser",
  "cr",
  "unified-share",
  "omarchy-unified-share",
  "omarchy-startup-manager",
  "ccu",
  "multiplication-persistance",
]);

const repoName = (url: string) =>
  url.replace(/\/$/, "").split("/").at(-1)?.toLowerCase();
const featured = new Set(
  [
    ...projects.map((project) => project.github),
    ...explorations.map((item) => item.href),
  ].map(repoName),
);
const extra = snapshot.repos.filter(
  (repo) => !featured.has(repo.name.toLowerCase()),
);

/** Public repos beyond the curated projects, most starred first. */
export const moreProjects: readonly Repo[] = extra.filter(
  (repo) => !EXPERIMENTS.has(repo.name),
);
/** Public repos that are experiments, beyond the curated lab. */
export const moreExperiments: readonly Repo[] = extra.filter((repo) =>
  EXPERIMENTS.has(repo.name),
);
/** Merged PRs in other people's repos: several-PR repos first, then single PRs. */
export const upstreamRepos: readonly Upstream[] = snapshot.upstream.filter(
  (entry) => entry.merged > 1,
);
export const upstreamSingles: readonly Upstream[] = snapshot.upstream.filter(
  (entry) => entry.merged === 1,
);
export const upstreamMerged = snapshot.upstream.reduce(
  (sum, entry) => sum + entry.merged,
  0,
);
