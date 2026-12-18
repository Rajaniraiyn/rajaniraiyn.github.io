// Where the writing page's external entries come from. `bun run sync:writing` reads this, fetches
// each entry's title, date, description and cover at build time, self-hosts the covers in
// `src/assets/writing/`, and writes the snapshot to `src/data/writing.json`. Nothing third-party
// loads at runtime: the page shows static cards that link out.

/** DEV.to articles by this user, kept when they landed (reactions) or are recent and substantial. */
export const devto = {
  user: "rajaniraiyn",
  minReactions: 14,
  /** Newer posts are kept from this year on when at least this long. */
  recent: { year: 2026, minMinutes: 4 },
} as const;

/**
 * Anything else, by URL: YouTube videos (oEmbed), X Articles, talks, other posts (Open Graph tags).
 * X doesn't serve its tags to scripts, so give an X Article its title, date and cover here. Any
 * field set here wins over what's fetched.
 */
export type LinkSource = {
  url: string;
  title?: string;
  date?: string;
  description?: string;
  /** A cover image URL, when the page has none or the wrong one. */
  image?: string;
};

export const links: readonly LinkSource[] = [];

/**
 * Cover overrides by entry URL: another image URL, or null for none (the card then sets the title
 * large instead). For covers that went missing upstream.
 */
export const covers: Readonly<Record<string, string | null>> = {
  // DEV now serves an "image no longer exists" placeholder for this one.
  "https://dev.to/rajaniraiyn/spice-up-your-svelte-app-with-sound-interactions-using-svelte-sound-4i6b":
    null,
};
