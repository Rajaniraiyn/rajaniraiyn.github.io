import { For } from "solid-js";
import type { TimelineEntry } from "@/data/works";
import { platform } from "@/game/host";
import { Badge } from "../atoms/badge";

/** A role's milestones as a vertical timeline: a dot per entry on a line that ends with the list. */
export function Milestones(props: { entries: readonly TimelineEntry[] }) {
  return (
    <ol class="relative space-y-4 before:absolute before:inset-y-3 before:left-[0.3125rem] before:w-px before:bg-border">
      <For each={props.entries}>
        {(entry) => (
          <li class="relative grid grid-cols-[0.6875rem_1fr] gap-4">
            <span
              aria-hidden="true"
              class="mt-5 size-[0.6875rem] rounded-full border-2 border-background bg-foreground ring-1 ring-border"
            />
            <article
              ref={platform({ surface: "concrete" })}
              class="space-y-3 rounded-2xl border border-border bg-card p-4 corner-squircle"
            >
              <header class="flex flex-col gap-1 @md:flex-row @md:items-baseline @md:justify-between @md:gap-4">
                <h3 class="text-sm font-semibold">{entry.title}</h3>
                <p class="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {entry.date}
                </p>
              </header>
              <ul class="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground marker:text-border">
                <For each={entry.points}>{(point) => <li>{point}</li>}</For>
              </ul>
              <For each={entry.tags ? [entry.tags] : []}>
                {(tags) => (
                  <ul aria-label="Tags" class="flex flex-wrap gap-1.5">
                    <For each={tags}>
                      {(tag) => (
                        <li>
                          <Badge>{tag}</Badge>
                        </li>
                      )}
                    </For>
                  </ul>
                )}
              </For>
            </article>
          </li>
        )}
      </For>
    </ol>
  );
}
