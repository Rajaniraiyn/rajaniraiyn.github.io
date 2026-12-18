// The writing page's entries: local posts (MDX in src/routes/writing/(post)/, read from the router)
// and external ones from the build-time snapshot (src/data/writing.json, `bun run sync:writing`).
import snapshot from "./writing.json";

/** A self-hosted cover, in src/assets/writing/. */
export type Cover = { file: string; width: number; height: number };

/** An article, video or link published elsewhere, with its metadata fetched at build time. */
export type ExternalEntry = {
  id: string;
  kind: "article" | "video";
  /** Where it lives: DEV, YouTube, X, or a host name. */
  source: string;
  title: string;
  date: string;
  href: string;
  description?: string;
  readingMinutes?: number;
  cover?: Cover;
};

export type WritingSnapshot = { syncedAt: string; entries: ExternalEntry[] };

/** One card on the writing page: a local post or an external entry. */
export type Entry = {
  title: string;
  date: string;
  href: string;
  description?: string;
  /** Unset for local posts. */
  source?: string;
  kind: "post" | ExternalEntry["kind"];
  readingMinutes?: number;
  cover?: string;
  draft?: boolean;
};

export const externalEntries = (snapshot as WritingSnapshot).entries;
export const writingSyncedAt = snapshot.syncedAt;
