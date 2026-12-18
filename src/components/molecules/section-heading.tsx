import { Show } from "solid-js";
import { platform } from "@/game/platform";
import { Icon } from "../atoms/icon";
import type { Href } from "../atoms/link";

/** A section's pixel-font title, its optional one-liner, and an optional link to the full list. */
export function SectionHeading(props: {
  id: string;
  title: string;
  description?: string | undefined;
  more?: { href: Href; label: string } | undefined;
}) {
  return (
    <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-2">
      <div class="space-y-1">
        <h2
          id={props.id}
          {...platform("wood")}
          class="w-fit font-pixel text-2xl font-bold uppercase"
        >
          {props.title}
        </h2>
        <Show when={props.description}>
          <p class="text-xs text-muted-foreground">{props.description}</p>
        </Show>
      </div>
      <Show when={props.more}>
        {(more) => (
          <a
            href={more().href}
            class="group ml-auto inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {more().label}
            <Icon
              name="chevron-right"
              class="size-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </a>
        )}
      </Show>
    </div>
  );
}
