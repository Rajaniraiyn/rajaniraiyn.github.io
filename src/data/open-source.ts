import snapshot from "./open-source.json";
import { explorations, projects } from "./projects";
import { communityPulls } from "./upstream";

export type Repo = (typeof snapshot.repos)[number];
/** One upstream repo's merged PRs: the author-filtered list when several, else the PR itself. */
export type Upstream = {
  repo: string;
  merged: number;
  latest: string;
  url: string;
  title: string | null;
};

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
const byRepo = Map.groupBy(communityPulls, (pull) => pull.repo);
const upstream: Upstream[] = [...byRepo]
  .map(([repo, pulls]) => ({
    repo,
    merged: pulls.length,
    latest: pulls
      .map((pull) => pull.merged)
      .sort()
      .at(-1)!,
    url:
      pulls.length > 1
        ? `https://github.com/${repo}/pulls?q=${encodeURIComponent("is:pr author:Rajaniraiyn is:merged")}`
        : pulls[0]!.url,
    title: pulls.length === 1 ? pulls[0]!.title : null,
  }))
  .sort((a, b) => b.merged - a.merged || b.latest.localeCompare(a.latest));

/** Merged PRs in other people's repos (employer repos aside): several-PR repos first, then singles. */
export const upstreamRepos: readonly Upstream[] = upstream.filter(
  (entry) => entry.merged > 1,
);
export const upstreamSingles: readonly Upstream[] = upstream.filter(
  (entry) => entry.merged === 1,
);
export const upstreamMerged = communityPulls.length;
