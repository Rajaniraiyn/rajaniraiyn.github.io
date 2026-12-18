import { For } from "solid-js";
import { Icon } from "@/components/atoms/icon";
import { PillLink } from "@/components/atoms/pill-link";
import { WritingCard } from "@/components/molecules/writing-card";
import { type Entry, externalEntries } from "@/data/writing";
import { isPostInfo, type PostInfo } from "@/lib/writing";
import { paths, Router } from "@/router";
import { site } from "@/site";

export const route = {
  info: {
    title: "Writing",
    description: `Posts, articles and talks by ${site.author}: browsers, runtimes, compilers and dev tools.`,
  },
};

// The router's tree drops the `(post)` group: its children are the local posts, paths relative to
// /writing. A production build has no draft routes (vite.config.ts `toPath`).
// Built on render, not at module scope, so the eager `route` export doesn't pull the data in.
function entries(): Entry[] {
  const group = Router.routes.find(
    (entry) => entry.path === "/writing/" && entry.children,
  );
  const posts: Entry[] = (group?.children ?? []).flatMap((post) => {
    const info: PostInfo | undefined = isPostInfo(post.info)
      ? post.info
      : undefined;
    if (!info) return [];
    return [
      {
        kind: "post" as const,
        href: `${paths.writing()}${post.path.replace(/^\//, "")}`.replace(
          /\/?$/,
          "/",
        ),
        title: info.title,
        date: info.date,
        ...(info.description ? { description: info.description } : {}),
        ...(info.cover ? { cover: info.cover } : {}),
        ...(info.draft ? { draft: true } : {}),
      },
    ];
  });
  const external: Entry[] = externalEntries.map(({ cover, id: _, ...entry }) =>
    cover ? { ...entry, cover: cover.file } : entry,
  );
  return [...posts, ...external].sort((a, b) => b.date.localeCompare(a.date));
}

export default function Writing() {
  return (
    <main class="@container space-y-8 px-2">
      <div class="space-y-4">
        <PillLink href={paths()} icon="arrow-left">
          Home
        </PillLink>
        <div class="flex flex-wrap items-end justify-between gap-2">
          <div class="space-y-1">
            <h1 class="font-pixel text-3xl font-bold uppercase">Writing</h1>
            <p class="text-sm text-muted-foreground">
              Posts here, and what I’ve written or recorded elsewhere.
            </p>
          </div>
          <a
            href={`${import.meta.env.BASE_URL}writing/feed.xml`}
            class="inline-flex min-h-6 items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Icon name="rss" class="size-3.5" />
            Feed
          </a>
        </div>
      </div>
      <ul class="grid gap-3 @xl:grid-cols-2">
        <For each={entries()}>
          {(entry, index) => (
            <li class="grid">
              <WritingCard entry={entry} eager={index() < 2} />
            </li>
          )}
        </For>
      </ul>
    </main>
  );
}
