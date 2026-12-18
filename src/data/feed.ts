// Curated external & media feed items (DEV.to articles, YouTube videos, photos/images).
// DEV.to items come from `src/data/synced.json` (refreshed weekly via `.github/workflows/sync.yml`)
// and link straight to their DEV.to URL. Local MDX notes in `src/routes/feed/(post)/*.mdx`
// are merged automatically by `src/routes/feed/index.tsx`.

import synced from "./synced.json";

export type FeedItem =
  | {
      readonly kind: "post";
      readonly title: string;
      readonly date: string;
      readonly href: string;
      readonly description?: string;
    }
  | {
      readonly kind: "article";
      readonly title: string;
      readonly date: string;
      readonly href: string;
      readonly source: string;
      readonly description?: string;
      readonly readingMinutes?: number;
      readonly reactions?: number;
    }
  | {
      readonly kind: "video";
      readonly title: string;
      readonly date: string;
      readonly youtubeId: string;
      readonly href?: string;
      readonly description?: string;
    }
  | {
      readonly kind: "image";
      readonly title: string;
      readonly date: string;
      readonly src: string;
      readonly alt: string;
      readonly width: number;
      readonly height: number;
      readonly caption?: string;
      readonly href?: string;
    };

const devtoArticles: readonly Exclude<FeedItem, { kind: "post" }>[] =
  synced.devto.map((article) => ({
    kind: "article",
    title: article.title,
    date: article.date,
    href: article.href,
    source: "dev.to",
    readingMinutes: article.readingMinutes,
    reactions: article.reactions,
  }));

// Add standalone videos or images here as you publish them.
const mediaItems: readonly Exclude<FeedItem, { kind: "post" }>[] = [];

export const externalFeed: readonly Exclude<FeedItem, { kind: "post" }>[] = [
  ...devtoArticles,
  ...mediaItems,
];
