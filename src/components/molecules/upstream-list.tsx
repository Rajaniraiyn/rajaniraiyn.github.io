import { For } from "solid-js";
import type { UpstreamContribution } from "@/data/projects";
import { platform } from "@/game/platform";

/** Contributions to other people's projects, one link card each. */
export function UpstreamList(props: {
  items: readonly UpstreamContribution[];
}) {
  return (
    <ul class="flex flex-col gap-2.5">
      <For each={props.items}>
        {(item) => (
          <li {...platform("plate")}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              class="group block rounded-2xl border border-border bg-card px-3.5 py-2.5 transition-colors corner-squircle hover:border-foreground/30 hover:bg-accent"
            >
              <span class="flex flex-wrap items-baseline justify-between gap-2">
                <span class="text-sm font-semibold group-hover:underline">
                  {item.project}
                </span>
                <span class="text-xs text-muted-foreground">{item.scope}</span>
              </span>
              <span class="mt-1 block text-xs leading-relaxed text-muted-foreground">
                {item.detail}
              </span>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
