import { For } from "solid-js";
import type { Upstream } from "@/data/open-source";
import { platform } from "@/game/platform";
import { Icon } from "../atoms/icon";

/**
 * Every merged upstream PR, by repo. Repos with several PRs come first as a tile grid, each
 * linking to my merged PRs there; single PRs follow as compact rows: repo, PR title, link.
 */
export function UpstreamIndex(props: {
  repos: readonly Upstream[];
  singles: readonly Upstream[];
}) {
  return (
    <div class="space-y-3">
      <ul class="grid grid-cols-2 gap-2.5 @xl:grid-cols-4">
        <For each={props.repos}>
          {(entry) => (
            <li {...platform("plate")} class="grid min-w-0">
              <a
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                class="group flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-3 transition-colors corner-squircle hover:border-foreground/30 hover:bg-accent"
              >
                <span class="font-pixel text-2xl leading-none tabular-nums">
                  {entry.merged}
                </span>
                <span class="space-y-0.5">
                  <span class="block truncate text-xs font-semibold group-hover:underline">
                    {entry.repo}
                  </span>
                  <span class="block text-[11px] text-muted-foreground">
                    merged PRs
                  </span>
                </span>
              </a>
            </li>
          )}
        </For>
      </ul>
      <ul class="divide-y divide-border rounded-2xl border border-border bg-card corner-squircle">
        <For each={props.singles}>
          {(entry) => (
            <li {...platform("wood")}>
              <a
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                class="group flex items-baseline gap-3 px-3.5 py-2 text-xs transition-colors hover:bg-accent"
              >
                <span class="shrink-0 font-semibold">{entry.repo}</span>
                <span class="min-w-0 flex-1 truncate text-muted-foreground">
                  {entry.title}
                </span>
                <Icon
                  name="arrow-up-right"
                  class="size-3.5 shrink-0 self-center text-muted-foreground group-hover:text-foreground"
                />
              </a>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}
