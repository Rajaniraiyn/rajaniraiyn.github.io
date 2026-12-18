// Snapshots public GitHub repos into `src/data/open-source.json` and every merged PR in other
// people's public repos into `src/data/upstream.json`, so the build never calls GitHub. Needs the
// GitHub CLI, signed in, or a token in CI (scripts/github.ts): `bun run sync:open-source`. The lists below keep out
// employer work, forks and trivial repos; the one employer repo that is public open source is
// fetched on its own and tagged, so pages can show it apart from community contributions.
import { resolve } from "node:path";
import { GITHUB_USER as USER, paginate } from "./github";
// Employer orgs and the owner's own orgs: never upstream contributions.
const NOT_UPSTREAM = [
  "abacusai",
  "realityengines",
  "portalcorp",
  USER,
  "arut-land",
];
// Employer repos that are public open source: shown, but tagged with the employer.
const EMPLOYER_OSS: Record<string, string> = {
  "abacusai/abacusai-bot": "Abacus.AI",
};
// Friends' and course projects: real merged PRs, but not the work the site is about. Left out of
// the snapshots entirely, so they're in no map, list, count or chunk.
const SKIP_UPSTREAM = new Set([
  "Teejaswan/spreadsheet",
  "Teejaswan/todo",
  "Teejaswan/chem",
  "ironnicko/d2socials",
  "aadhithya/rajiniPP",
  "shubhamku044/myportfolio",
  "zriyansh/awesome-os",
  "GeorgianStan/context-menu-poc",
]);
// Profile, config and boilerplate repos, and early projects that no longer represent the work.
const SKIP_REPOS = new Set([
  "Rajaniraiyn",
  "rajaniraiyn.github.io",
  "homebrew-tap",
  "HTML-Boilerplate",
  "c-boilerplate",
  "modern-js-boilerplate",
  "modern-web-boilerplate",
  "rot-landing-page",
  "SIH",
  "Wish",
  "gif",
  "file-manager",
  "electronica",
  "react-interactive-editor",
  "cssunicorn",
]);

type Repo = {
  name: string;
  description: string | null;
  stargazerCount: number;
  isArchived: boolean;
  isFork: boolean;
  pushedAt: string;
  primaryLanguage: { name: string } | null;
  url: string;
  homepageUrl: string | null;
};

// No em dashes in visible copy: repo descriptions are written elsewhere, so normalize them here.
const tidy = (text: string) => text.replace(/\s*[—–]\s*/g, ": ").trim();

const repoNodes = await paginate<
  {
    user: {
      repositories: {
        pageInfo: { hasNextPage: boolean; endCursor: string | null };
        nodes: Repo[];
      };
    };
  },
  Repo
>(
  `query($login: String!, $cursor: String) {
    user(login: $login) {
      repositories(first: 100, after: $cursor, privacy: PUBLIC, ownerAffiliations: OWNER) {
        pageInfo { hasNextPage endCursor }
        nodes { name description stargazerCount isArchived isFork pushedAt primaryLanguage { name } url homepageUrl }
      }
    }
  }`,
  { login: USER },
  (data) => data.user.repositories,
);
const repos = repoNodes
  .filter(
    (repo) => !repo.isFork && repo.description && !SKIP_REPOS.has(repo.name),
  )
  .map((repo) => ({
    name: repo.name,
    description: tidy(repo.description!),
    stars: repo.stargazerCount,
    language: repo.primaryLanguage?.name ?? null,
    archived: repo.isArchived,
    updated: repo.pushedAt.slice(0, 10),
    url: repo.url,
    homepage: repo.homepageUrl || null,
  }))
  .sort((a, b) => b.stars - a.stars || b.updated.localeCompare(a.updated));

type Pull = {
  number: number;
  title: string;
  url: string;
  mergedAt: string;
  additions: number;
  deletions: number;
  commits: { totalCount: number };
  repository: { nameWithOwner: string; isPrivate: boolean };
};

const searchPulls = (query: string) =>
  paginate<
    {
      search: {
        pageInfo: { hasNextPage: boolean; endCursor: string | null };
        nodes: Pull[];
      };
    },
    Pull
  >(
    `query($q: String!, $cursor: String) {
      search(query: $q, type: ISSUE, first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes { ... on PullRequest { number title url mergedAt additions deletions commits { totalCount } repository { nameWithOwner isPrivate } } }
      }
    }`,
    { q: query },
    (data) => data.search,
  );

const found = [
  ...(await searchPulls(
    `author:${USER} is:pr is:merged ${NOT_UPSTREAM.map((owner) => `-user:${owner}`).join(" ")}`,
  )),
  ...(
    await Promise.all(
      Object.keys(EMPLOYER_OSS).map((repo) =>
        searchPulls(`author:${USER} is:pr is:merged repo:${repo}`),
      ),
    )
  ).flat(),
];
const pulls = found
  .filter(
    (pull) =>
      !pull.repository.isPrivate &&
      !SKIP_UPSTREAM.has(pull.repository.nameWithOwner),
  )
  .map((pull) => {
    const repo = pull.repository.nameWithOwner;
    return {
      repo,
      number: pull.number,
      title: tidy(pull.title),
      url: pull.url,
      merged: pull.mergedAt.slice(0, 10),
      additions: pull.additions,
      deletions: pull.deletions,
      commits: pull.commits.totalCount,
      ...(EMPLOYER_OSS[repo] ? { employer: EMPLOYER_OSS[repo] } : {}),
    };
  })
  .sort((a, b) => a.repo.localeCompare(b.repo) || a.number - b.number);

await Bun.write(
  resolve(import.meta.dir, "../src/data/open-source.json"),
  `${JSON.stringify({ syncedAt: new Date().toISOString().slice(0, 10), repos }, null, 2)}\n`,
);
await Bun.write(
  resolve(import.meta.dir, "../src/data/upstream.json"),
  `${JSON.stringify({ syncedAt: new Date().toISOString().slice(0, 10), pulls }, null, 1)}\n`,
);
// The upstream map's own data: per repo, each PR as [number, additions, deletions, commits, merged],
// without titles, so the map's chunk stays small (titles load from upstream.json on hover).
const byRepo = Map.groupBy(pulls, (pull) => pull.repo);
await Bun.write(
  resolve(import.meta.dir, "../src/data/upstream-map.json"),
  `${JSON.stringify({
    syncedAt: new Date().toISOString().slice(0, 10),
    repos: [...byRepo].map(([name, items]) => ({
      name,
      ...(items[0]!.employer ? { employer: items[0]!.employer } : {}),
      pulls: items.map((pull) => [
        pull.number,
        pull.additions,
        pull.deletions,
        pull.commits,
        pull.merged,
      ]),
    })),
  })}\n`,
);
console.log(`${repos.length} repos, ${pulls.length} upstream PRs`);
