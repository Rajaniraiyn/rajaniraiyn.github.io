import { Show } from "solid-js";
import type { Entry } from "@/data/writing";
import { formatDate } from "@/lib/date";
import { Badge } from "../atoms/badge";
import { Icon } from "../atoms/icon";

// Every self-hosted cover, by file name: the build hashes and serves them like any other asset.
const covers = import.meta.glob<string>("/src/assets/writing/*.webp", {
  eager: true,
  import: "default",
  query: "?no-inline",
});
export const coverUrl = (file: string | undefined) =>
  file ? covers[`/src/assets/writing/${file}`] : undefined;

/**
 * One entry as a static card: cover (or the title set large when there is none), where it lives,
 * date and length, title and summary. External entries open in a new tab; nothing third-party
 * loads until then.
 */
export function WritingCard(props: { entry: Entry; eager?: boolean }) {
  const external = () => props.entry.kind !== "post";
  const image = () => coverUrl(props.entry.cover);
  return (
    <a
      href={props.entry.href}
      {...(external() ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      class="group surface surface-link flex flex-col overflow-hidden"
    >
      <div class="relative aspect-[2/1] overflow-hidden border-b border-border bg-muted">
        <Show
          when={image()}
          fallback={
            <span class="absolute inset-0 grid place-items-center bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:12px_12px] p-6 text-center font-pixel text-lg text-balance text-muted-foreground uppercase">
              {props.entry.title}
            </span>
          }
        >
          {(src) => (
            <img
              src={src()}
              alt=""
              loading={props.eager ? "eager" : "lazy"}
              decoding="async"
              class="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
            />
          )}
        </Show>
        <Show when={props.entry.kind === "video"}>
          <span class="absolute inset-0 grid place-items-center">
            <span class="grid size-11 place-items-center rounded-full bg-scrim text-scrim-foreground backdrop-blur-sm">
              <Icon name="play" class="size-4 fill-current" />
            </span>
          </span>
        </Show>
      </div>
      <div class="flex flex-1 flex-col gap-1.5 p-4">
        <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <Show when={props.entry.draft}>
            <Badge variant="outline">Draft</Badge>
          </Show>
          <Show when={props.entry.source}>
            {(source) => <span>{source()}</span>}
          </Show>
          <time datetime={props.entry.date} class="tabular-nums">
            {formatDate(props.entry.date)}
          </time>
          <Show when={props.entry.readingMinutes}>
            {(minutes) => <span>{minutes()} min read</span>}
          </Show>
          <Show when={external()}>
            <Icon name="arrow-up-right" class="ml-auto size-3.5" />
          </Show>
        </p>
        <h2 class="text-sm font-semibold text-pretty">{props.entry.title}</h2>
        <Show when={props.entry.description}>
          {(description) => (
            <p class="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {description()}
            </p>
          )}
        </Show>
      </div>
    </a>
  );
}
