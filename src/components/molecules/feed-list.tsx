import { For, Match, Show, Switch } from "solid-js";
import type { FeedItem } from "@/data/feed";
import { Icon } from "../atoms/icon";
import { Link } from "../atoms/link";
import { YouTubeEmbed } from "../atoms/youtube-embed";

export function FeedList(props: { items: readonly FeedItem[] }) {
  return (
    <ul class="m-0 flex list-none flex-col divide-y divide-border border-t border-border p-0">
      <For each={props.items}>
        {(item) => (
          <li class="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-[6.5rem_1fr] sm:gap-6">
            <time
              datetime={item.date}
              class="pt-0.5 text-xs text-muted-foreground tabular-nums"
            >
              {item.date}
            </time>

            <div class="flex min-w-0 flex-col gap-1">
              <Switch>
                <Match when={item.kind === "post" && item}>
                  {(post) => <Link href={post().href}>{post().title}</Link>}
                </Match>
                <Match when={item.kind === "article" && item}>
                  {(article) => (
                    <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <Link href={article().href} rel="noopener noreferrer">
                        {article().title}
                      </Link>
                      <span class="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Icon name="arrow-up-right" class="size-3" />
                        <span>{article().source}</span>
                        <Show when={article().readingMinutes}>
                          {(mins) => ` · ${mins()} min`}
                        </Show>
                      </span>
                    </div>
                  )}
                </Match>
                <Match when={item.kind === "video" && item}>
                  {(video) => (
                    <div class="flex flex-col gap-2">
                      <span class="font-medium text-foreground">
                        {video().title}
                      </span>
                      <YouTubeEmbed
                        id={video().youtubeId}
                        title={video().title}
                      />
                      <Show when={video().href}>
                        {(href) => (
                          <p class="m-0 text-xs text-muted-foreground">
                            <Link href={href()} rel="noopener noreferrer">
                              Companion article on dev.to
                            </Link>
                          </p>
                        )}
                      </Show>
                    </div>
                  )}
                </Match>
                <Match when={item.kind === "image" && item}>
                  {(image) => (
                    <figure class="m-0 flex flex-col gap-2">
                      <Show
                        when={image().href}
                        fallback={
                          <span class="font-medium text-foreground">
                            {image().title}
                          </span>
                        }
                      >
                        {(href) => <Link href={href()}>{image().title}</Link>}
                      </Show>
                      <img
                        src={image().src}
                        alt={image().alt}
                        width={image().width}
                        height={image().height}
                        loading="lazy"
                        class="block w-full rounded-lg border border-border"
                      />
                      <Show when={image().caption}>
                        {(caption) => (
                          <figcaption class="text-xs text-muted-foreground">
                            {caption()}
                          </figcaption>
                        )}
                      </Show>
                    </figure>
                  )}
                </Match>
              </Switch>

              <Show
                when={
                  item.kind !== "image" && "description" in item
                    ? item.description
                    : undefined
                }
              >
                {(description) => (
                  <p class="m-0 text-sm text-muted-foreground">
                    {description()}
                  </p>
                )}
              </Show>
            </div>
          </li>
        )}
      </For>
    </ul>
  );
}
