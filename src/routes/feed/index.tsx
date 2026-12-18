import { FeedList } from "@/components/molecules/feed-list";
import { externalFeed, type FeedItem } from "@/data/feed";
import { Router, paths } from "@/router";
import { site } from "@/site";

export const route = {
  info: {
    title: "Feed",
    description: `Notes and articles by ${site.author}.`,
  },
};

// The router's tree already drops `(post)`: its children are the local MDX posts, paths relative to /feed.
// Built on render, not at module scope, so the eager `route` export doesn't pull the feed data in.
function feedItems(): FeedItem[] {
  const group = Router.routes.find(
    (entry) => entry.path === "/feed/" && entry.children,
  );
  const localPosts: FeedItem[] = (group?.children ?? []).map((post) => ({
    kind: "post",
    href: `${paths.feed}${post.path}`,
    title: post.info.title,
    date: post.info.date,
    description: post.info.description,
  }));
  return [...localPosts, ...externalFeed].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
}

export default function Feed() {
  return (
    <main class="flex flex-col gap-8">
      <div class="flex flex-col gap-1.5">
        <h1 class="m-0 text-3xl font-semibold tracking-tight">Feed</h1>
        <p class="m-0 text-sm text-muted-foreground">
          Notes written here and selected articles on dev.to.
        </p>
      </div>
      <FeedList items={feedItems()} />
    </main>
  );
}
