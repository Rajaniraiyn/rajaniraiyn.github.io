// Syncs public GitHub activity + pinned/active project stats and top DEV.to articles
// into `src/data/synced.json`. Run locally or via `.github/workflows/sync.yml` once a week
// so visitors never hit rate limits or make client-side API calls.

import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const GITHUB_USER = "Rajaniraiyn";
const DEVTO_USER = "rajaniraiyn";
const MIN_DEVTO_REACTIONS = 14;
const TRACKED_REPOS = [
  "jzon-rs",
  "windows11",
  "awesome-electron-browsers",
  "react-alien-signals",
  "svelte-sound",
  "CefSwift",
  "raj-browser",
  "rtube",
  "rajeo",
] as const;

const LEVEL_MAP: Record<string, 0 | 1 | 2 | 3 | 4> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

interface GhDay {
  date: string;
  contributionCount: number;
  contributionLevel: string;
}

interface GhGraphQLResponse {
  data?: {
    user?: {
      status?: { message?: string | null; emoji?: string | null } | null;
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: GhDay[] }[];
        };
      };
      repositories: {
        nodes: {
          name: string;
          stargazerCount: number;
          primaryLanguage: { name: string } | null;
          pushedAt: string;
        }[];
      };
    };
  };
  errors?: { message: string }[];
}

async function fetchGitHub() {
  const query = `query {
    user(login: "${GITHUB_USER}") {
      status { message emoji }
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays { date contributionCount contributionLevel }
          }
        }
      }
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
        nodes { name stargazerCount primaryLanguage { name } pushedAt }
      }
    }
  }`;

  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  let payload: GhGraphQLResponse;

  if (token) {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "rajaniraiyn.dev-sync",
      },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error(`GitHub GraphQL failed: ${res.status}`);
    payload = (await res.json()) as GhGraphQLResponse;
  } else {
    // Local fallback: use authenticated `gh` CLI when running without GITHUB_TOKEN.
    const proc = Bun.spawn(["gh", "api", "graphql", "-f", `query=${query}`], {
      stdout: "pipe",
      stderr: "pipe",
    });
    const out = await new Response(proc.stdout).text();
    const err = await new Response(proc.stderr).text();
    if ((await proc.exited) !== 0)
      throw new Error(`gh api graphql failed: ${err.trim()}`);
    payload = JSON.parse(out) as GhGraphQLResponse;
  }

  if (payload.errors?.length || !payload.data?.user)
    throw new Error(
      `GitHub GraphQL error: ${JSON.stringify(payload.errors ?? "missing user")}`,
    );

  const user = payload.data.user;
  const cal = user.contributionsCollection.contributionCalendar;

  // Compact encoding: only store the first day's ISO date + parallel arrays of counts & levels.
  // Reconstructing dates in the client takes 3 lines and shrinks synced.json from 29 KB to ~3.5 KB.
  const allDays = cal.weeks.flatMap((week) => week.contributionDays);
  const startDate = allDays[0]?.date ?? "";
  const counts = allDays.map((day) => day.contributionCount);
  const levels = allDays.map((day) => LEVEL_MAP[day.contributionLevel] ?? 0);

  // Compute current & longest streak from the calendar.
  let longestStreak = 0;
  let running = 0;
  for (const count of counts) {
    if (count > 0) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else running = 0;
  }
  let currentStreak = 0;
  for (let i = counts.length - 1; i >= 0; i--) {
    const count = counts[i]!;
    // Today (last entry) might still have 0 commits so far; skip only the final day if 0.
    if (count === 0 && i === counts.length - 1) continue;
    if (count > 0) currentStreak++;
    else break;
  }

  const stars: Record<string, number> = {};
  for (const repo of user.repositories.nodes) {
    if ((TRACKED_REPOS as readonly string[]).includes(repo.name))
      stars[repo.name] = repo.stargazerCount;
  }

  return {
    status: user.status?.message ?? null,
    totalContributions: cal.totalContributions,
    currentStreak,
    longestStreak,
    startDate,
    counts,
    levels,
    stars,
  };
}

interface DevToArticle {
  title: string;
  description: string;
  url: string;
  canonical_url: string;
  published_at: string;
  reading_time_minutes: number;
  public_reactions_count: number;
  comments_count: number;
}

const cleanTitle = (title: string) =>
  title
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

async function fetchDevTo() {
  const res = await fetch(
    `https://dev.to/api/articles?username=${DEVTO_USER}&per_page=100`,
    { headers: { "User-Agent": "rajaniraiyn.dev-sync" } },
  );
  if (!res.ok) throw new Error(`DEV.to API failed: ${res.status}`);
  const items = (await res.json()) as DevToArticle[];

  // Keep only the posts that actually landed (high reactions/discussion) plus the newest 2026 piece,
  // skipping video cross-posts that just point to YouTube.
  return items
    .filter((article) => {
      if (article.canonical_url.includes("youtu.be")) return false;
      const year = Number(article.published_at.slice(0, 4));
      return (
        article.public_reactions_count >= MIN_DEVTO_REACTIONS ||
        (year >= 2026 && article.reading_time_minutes >= 4)
      );
    })
    .map((article) => ({
      title: cleanTitle(article.title),
      date: article.published_at.slice(0, 10),
      href: article.url,
      readingMinutes: article.reading_time_minutes,
      reactions: article.public_reactions_count,
    }));
}

const [github, devto] = await Promise.all([fetchGitHub(), fetchDevTo()]);

const synced = {
  syncedAt: new Date().toISOString().slice(0, 10),
  github,
  devto,
};

const outPath = resolve(import.meta.dir, "../src/data/synced.json");
await writeFile(outPath, `${JSON.stringify(synced)}\n`);
console.log(
  `Synced ${github.totalContributions} contributions (${github.counts.length} days), ${Object.keys(github.stars).length} repos, ${devto.length} DEV.to posts -> src/data/synced.json`,
);
