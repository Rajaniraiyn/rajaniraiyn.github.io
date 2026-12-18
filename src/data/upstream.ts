// Merged PRs in other people's public repos, from `bun run sync:open-source`. The map reads the
// compact snapshot (no titles); titles load from upstream.json only when a tooltip asks.
import { handle } from "../meta";
import snapshot from "./upstream-map.json";

export type UpstreamPull = {
  repo: string;
  number: number;
  additions: number;
  deletions: number;
  commits: number;
  merged: string;
  /** Set for an employer's public repo: shown, but never counted as community work. */
  employer?: string;
};

export type UpstreamRepo = {
  name: string;
  employer?: string;
  /** One plain line on what the PRs did, when there's more to say than the count. */
  note?: string;
  /** Friends' and course projects: counted, but drawn together in one small group. */
  minor: boolean;
  pulls: UpstreamPull[];
};

// What the PRs in each repo were about.
const NOTES: Record<string, string> = {
  "longbridge/nsh":
    "macOS haptics (#5463) and SF Symbols (#5466). Windows hosted-HWND focus, clipping and drag capture (#6604–#6606), PerMonitorV2 manifests, DWM backdrops. Linux GTK overlays (#6711) and keypad focus (#6697). Android click audio (#5450). Plus 100+ issues; credited in v0.10.0.",
  "abacusai/abacusai-bot":
    "Abacus.AI’s open source bot. It’s my day job, so it isn’t counted with the rest.",
  "assistant-ui/assistant-ui":
    "Async-iterator streaming for the local runtime (#597), thread import and export, and reset.",
  "2FastLabs/agent-squad":
    "Originally from AWS. libsql and SQLite conversation storage (#111), an OpenAI classifier, and async API fixes.",
  "tauri-apps/tauri": "A const fn dev-mode API refactor (#9890).",
  "goosewobbler/zutron": "WebContentsView state sync (#67).",
  "Yueyanc/electron-bridge-ipc":
    "Typed async IPC keyed by WebContents ID (#1, #2).",
  "boltffi/boltffi": "Fixed an Android JNI sync-callback crash on load (#249).",
};

/** Upstream work that isn't a merged PR: an investigation and a fix still in review. */
export const upstreamAlso = [
  {
    label: "TanStack/router #7906",
    href: "https://github.com/TanStack/router/pull/7906",
    detail: "traced ViewTransition promise rejections",
  },
  {
    label: "smol-rs/polling #272",
    href: "https://github.com/smol-rs/polling/pull/272",
    detail: "a fix for a Windows IOCP SeqCst wakeup race",
  },
] as const;

// Friends' and course projects: real merged PRs, but not where the work is.
const MINOR = new Set([
  "Teejaswan/spreadsheet",
  "Teejaswan/todo",
  "Teejaswan/chem",
  "ironnicko/d2socials",
  "aadhithya/rajiniPP",
  "shubhamku044/myportfolio",
  "zriyansh/awesome-os",
  "GeorgianStan/context-menu-poc",
]);

export const upstreamRepos: readonly UpstreamRepo[] = snapshot.repos
  .map((repo) => ({
    name: repo.name,
    ...("employer" in repo && repo.employer
      ? { employer: repo.employer as string }
      : {}),
    ...(NOTES[repo.name] ? { note: NOTES[repo.name] } : {}),
    minor: MINOR.has(repo.name),
    pulls: repo.pulls.map(
      ([number, additions, deletions, commits, merged]) => ({
        repo: repo.name,
        number: number as number,
        additions: additions as number,
        deletions: deletions as number,
        commits: commits as number,
        merged: merged as string,
        ...("employer" in repo && repo.employer
          ? { employer: repo.employer as string }
          : {}),
      }),
    ),
  }))
  .sort((a, b) => b.pulls.length - a.pulls.length);

const community = upstreamRepos.filter((repo) => !repo.employer);
/** Merged PRs in community repos: the employer's never count. */
export const communityMerged = community.reduce(
  (sum, repo) => sum + repo.pulls.length,
  0,
);
export const communityRepoCount = community.length;
export const upstreamSyncedAt = snapshot.syncedAt;

const author = handle.replace(/^@/, "");
/** A repo's merged PRs by me, on GitHub. */
export const pullsUrl = (repo: string) =>
  `https://github.com/${repo}/pulls?q=${encodeURIComponent(`is:pr author:${author} is:merged`)}`;
export const pullUrl = (pull: UpstreamPull) =>
  `https://github.com/${pull.repo}/pull/${pull.number}`;

/** PR titles by URL, loaded on first use. */
let titles: Promise<Map<string, string>> | undefined;
export const loadTitles = () =>
  (titles ??= import("./upstream.json").then(
    (full) => new Map(full.default.pulls.map((pull) => [pull.url, pull.title])),
  ));
