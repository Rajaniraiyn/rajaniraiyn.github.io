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
  // Title and link share a baseline on one row; the one-liner runs full width below.
  return (
    <div class="space-y-1">
      <div class="flex items-baseline justify-between gap-4">
        <h2
          id={props.id}
          {...platform("wood")}
          class="min-w-0 font-pixel text-2xl font-bold text-balance uppercase"
        >
          {props.title}
        </h2>
        <Show when={props.more}>
          {(more) => (
            <a
              href={more().href}
              class="group inline-flex min-h-6 shrink-0 items-center gap-0.5 text-xs font-medium whitespace-nowrap text-muted-foreground hover:text-foreground"
            >
              {more().label}
              <Icon
                name="chevron-right"
                class="size-3.5 self-center transition-transform group-hover:translate-x-0.5"
              />
            </a>
          )}
        </Show>
      </div>
      <Show when={props.description}>
        <p class="text-xs text-muted-foreground">{props.description}</p>
      </Show>
    </div>
  );
}
