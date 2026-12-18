import type { RouteSectionProps } from "@solidjs/router";
import { useRouteMatches } from "@solidjs/router";
import { Show } from "solid-js";
import { Icon } from "@/components/atoms/icon";
import { Link } from "@/components/atoms/link";
import { paths } from "@/router";
import { site } from "@/site";

export default function PostLayout(props: RouteSectionProps) {
  const matches = useRouteMatches();
  const info = () => matches().at(-1)?.route.info;
  const date = () =>
    info() && "date" in info()! && typeof info()!.date === "string"
      ? info()!.date
      : undefined;
  const blogPosting = () => {
    const meta = info();
    if (!meta?.title) return undefined;
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: meta.title,
      description: meta.description ?? site.description,
      datePublished: date(),
      author: { "@type": "Person", name: site.author, url: site.url.href },
    }).replaceAll("<", "\\u003c");
  };
  return (
    <main class="flex flex-col gap-6">
      <Show when={blogPosting()}>
        {(json) => <script type="application/ld+json" innerHTML={json()} />}
      </Show>
      <div class="flex items-center justify-between gap-4 border-b border-border pb-4 text-xs text-muted-foreground">
        <Link href={paths.feed}>
          <span class="inline-flex items-center gap-1.5">
            <Icon name="arrow-left" class="size-3.5" />
            <span>Back to feed</span>
          </span>
        </Link>
        <Show when={date()}>
          {(published) => (
            <time datetime={published()} class="tabular-nums">
              {published()}
            </time>
          )}
        </Show>
      </div>
      <article data-prose class="flex max-w-prose flex-col gap-4">
        {props.children}
      </article>
    </main>
  );
}
