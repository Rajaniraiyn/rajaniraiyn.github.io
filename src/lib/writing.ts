// Pure helpers for the writing page and its Atom feed (vite.config.ts imports this: no assets).

/** What a local post's front-matter holds. */
export type PostInfo = {
  title: string;
  description?: string;
  date: string;
  /** A cover's file name in src/assets/writing/. */
  cover?: string;
  /** Left out of the build, the sitemap and the feed until it's reviewed; shown in dev. */
  draft?: boolean;
};

export const isPostInfo = (info: unknown): info is PostInfo =>
  typeof info === "object" &&
  info !== null &&
  typeof (info as PostInfo).title === "string" &&
  typeof (info as PostInfo).date === "string";

/** False for a draft outside dev: the build skips drafts' routes and leaves them out of the feed. */
export const published = (info: unknown, dev: boolean) =>
  dev || !(isPostInfo(info) && info.draft);

export type FeedEntry = {
  title: string;
  date: string;
  url: string;
  summary?: string | undefined;
};

const escape = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** An Atom feed of the entries, newest first. */
export function atom(feed: {
  title: string;
  url: string;
  self: string;
  author: string;
  entries: readonly FeedEntry[];
}) {
  const entries = [...feed.entries].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const updated = `${entries[0]?.date ?? "1970-01-01"}T00:00:00Z`;
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escape(feed.title)}</title>
  <link href="${escape(feed.url)}"/>
  <link rel="self" href="${escape(feed.self)}"/>
  <id>${escape(feed.url)}</id>
  <updated>${updated}</updated>
  <author><name>${escape(feed.author)}</name></author>
${entries
  .map(
    (entry) => `  <entry>
    <title>${escape(entry.title)}</title>
    <link href="${escape(entry.url)}"/>
    <id>${escape(entry.url)}</id>
    <updated>${entry.date}T00:00:00Z</updated>${entry.summary ? `\n    <summary>${escape(entry.summary)}</summary>` : ""}
  </entry>`,
  )
  .join("\n")}
</feed>
`;
}
