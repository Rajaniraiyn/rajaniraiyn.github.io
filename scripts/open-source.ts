// Snapshots public GitHub repos and merged upstream PRs into `src/data/open-source.json` for the
// /open-source page, so the build never calls GitHub. Needs the GitHub CLI, signed in:
// `bun run sync:open-source`. Lists below keep out employer work, forks and trivial repos.
import { $ } from "bun";
import { resolve } from "node:path";

const USER = "Rajaniraiyn";
// Employer orgs and the owner's own orgs: never upstream contributions.
const NOT_UPSTREAM = [
  "abacusai",
  "realityengines",
  "portalcorp",
  USER,
  "arut-land",
];
// Toy repos of friends and course projects: real PRs, but not worth a visitor's attention.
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

const repos = (
  (await $`gh repo list ${USER} --limit 200 --visibility public --json name,description,stargazerCount,isArchived,isFork,pushedAt,primaryLanguage,url,homepageUrl`.json()) as Repo[]
)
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

const query = `author:${USER} is:pr is:merged ${NOT_UPSTREAM.map((owner) => `-user:${owner}`).join(" ")}`;
const search =
  await $`gh api graphql --paginate -f q=${query} -f query=${"query($q:String!,$endCursor:String){search(query:$q,type:ISSUE,first:100,after:$endCursor){pageInfo{hasNextPage endCursor} nodes{... on PullRequest{number title url mergedAt repository{nameWithOwner isPrivate}}}}}"} --jq ${".data.search.nodes[]"}`.text();

type Pull = {
  number: number;
  title: string;
  url: string;
  mergedAt: string;
  repository: { nameWithOwner: string; isPrivate: boolean };
};
const byRepo = new Map<string, Pull[]>();
for (const line of search.trim().split("\n")) {
  const pull = JSON.parse(line) as Pull;
  const repo = pull.repository.nameWithOwner;
  if (pull.repository.isPrivate || SKIP_UPSTREAM.has(repo)) continue;
  byRepo.set(repo, [...(byRepo.get(repo) ?? []), pull]);
}
const upstream = [...byRepo]
  .map(([repo, pulls]) => ({
    repo,
    merged: pulls.length,
    latest: pulls
      .map((pull) => pull.mergedAt.slice(0, 10))
      .sort()
      .at(-1)!,
    // Several PRs: the author-filtered list. One: the PR itself.
    url:
      pulls.length > 1
        ? `https://github.com/${repo}/pulls?q=${encodeURIComponent(`is:pr author:${USER} is:merged`)}`
        : pulls[0]!.url,
    title: pulls.length === 1 ? tidy(pulls[0]!.title) : null,
  }))
  .sort((a, b) => b.merged - a.merged || b.latest.localeCompare(a.latest));

await Bun.write(
  resolve(import.meta.dir, "../src/data/open-source.json"),
  `${JSON.stringify({ syncedAt: new Date().toISOString().slice(0, 10), repos, upstream }, null, 2)}\n`,
);
console.log(`${repos.length} repos, ${upstream.length} upstream repos`);
