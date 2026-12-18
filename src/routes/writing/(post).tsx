import type { RouteSectionProps } from "@solidjs/router";
import { useRouteMatches } from "@solidjs/router";
import { Show } from "solid-js";
import { Badge } from "@/components/atoms/badge";
import { PillLink } from "@/components/atoms/pill-link";
import { coverUrl } from "@/components/molecules/writing-card";
import { formatDate } from "@/lib/date";
import { isPostInfo } from "@/lib/writing";
import { paths } from "@/router";
import { site } from "@/site";

/** A local post: back link, cover, title block from its front-matter, then the MDX body. */
export default function PostLayout(props: RouteSectionProps) {
  const matches = useRouteMatches();
  const info = () => {
    const value = matches().at(-1)?.route.info;
    return isPostInfo(value) ? value : undefined;
  };
  const blogPosting = () => {
    const meta = info();
    if (!meta) return undefined;
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: meta.title,
      description: meta.description ?? site.description,
      datePublished: meta.date,
      author: { "@type": "Person", name: site.author, url: site.url.href },
    }).replaceAll("<", "\\u003c");
  };
  return (
    <main class="space-y-8 px-2">
      <Show when={blogPosting()}>
        {(json) => <script type="application/ld+json" innerHTML={json()} />}
      </Show>
      <PillLink href={paths.writing()} icon="arrow-left">
        Writing
      </PillLink>
      <Show when={info()}>
        {(meta) => (
          <header class="space-y-3">
            <Show when={coverUrl(meta().cover)}>
              {(src) => (
                <img
                  src={src()}
                  alt=""
                  fetchpriority="high"
                  class="surface aspect-[2/1] w-full object-cover"
                />
              )}
            </Show>
            <p class="flex items-center gap-2 text-xs text-muted-foreground">
              <Show when={meta().draft}>
                <Badge variant="outline">Draft</Badge>
              </Show>
              <time datetime={meta().date} class="tabular-nums">
                {formatDate(meta().date)}
              </time>
            </p>
          </header>
        )}
      </Show>
      <article data-prose class="flex max-w-prose flex-col gap-4">
        {props.children}
      </article>
    </main>
  );
}
