// Syncs the GitHub contribution calendar into `src/data/synced.json`. Run locally or via `.github/workflows/sync.yml` once a week
// so visitors never hit rate limits or make client-side API calls.

import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { GITHUB_USER, graphql } from "./github";

type Calendar = {
  user: {
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
        weeks: {
          contributionDays: { contributionCount: number; date: string }[];
        }[];
      };
    };
  } | null;
};

async function fetchGitHub() {
  const data = await graphql<Calendar>(
    `
      query ($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                }
              }
            }
          }
        }
      }
    `,
    { login: GITHUB_USER },
  );
  if (!data.user) throw new Error(`GitHub user ${GITHUB_USER} not found`);
  const calendar = data.user.contributionsCollection.contributionCalendar;
  // Compact: the first day's date and the daily counts. Levels come from the counts on the
  // site's own scale (src/lib/levels.ts), and the client rebuilds the dates.
  const days = calendar.weeks.flatMap((week) => week.contributionDays);
  return {
    totalContributions: calendar.totalContributions,
    startDate: days[0]?.date ?? "",
    counts: days.map((day) => day.contributionCount),
  };
}

const github = await fetchGitHub();

const synced = {
  syncedAt: new Date().toISOString().slice(0, 10),
  github,
};

const outPath = resolve(import.meta.dir, "../src/data/synced.json");
await writeFile(outPath, `${JSON.stringify(synced)}\n`);
console.log(
  `Synced ${github.totalContributions} contributions (${github.counts.length} days) -> src/data/synced.json`,
);
