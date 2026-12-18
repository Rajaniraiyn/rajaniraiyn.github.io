import snapshot from "./upstream.json";

/** A merged PR in someone else's public repo, from `bun run sync:open-source`. */
export type Pull = {
  repo: string;
  number: number;
  title: string;
  url: string;
  merged: string;
  additions: number;
  deletions: number;
  commits: number;
  /** Set for an employer's public repo: shown, but never counted as community work. */
  employer?: string;
};

export const pulls: readonly Pull[] = snapshot.pulls;
export const communityPulls = pulls.filter((pull) => !pull.employer);
export const upstreamSyncedAt = snapshot.syncedAt;
