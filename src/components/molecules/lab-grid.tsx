import { For } from "solid-js";
import type { Exploration } from "@/data/projects";
import { platform } from "@/game/host";
import { Badge } from "../atoms/badge";
import { Icon } from "../atoms/icon";

const card =
  "group relative flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 transition-colors corner-squircle hover:bg-accent";

/** Side projects as a grid of link cards: two columns once the section is wide enough. */
export function LabGrid(props: { items: readonly Exploration[] }) {
  return (
    <ul class="grid gap-3 @lg:grid-cols-2">
      <For each={props.items}>
        {(item) => (
          <li ref={platform({ surface: "metal" })} class="grid">
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              class={card}
            >
              <span class="flex items-start justify-between gap-2">
                <span class="text-sm font-semibold">{item.name}</span>
                <Icon
                  name="arrow-up-right"
                  class="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                />
              </span>
              <span class="w-fit">
                <Badge>{item.tag}</Badge>
              </span>
              <span class="text-xs leading-relaxed text-muted-foreground">
                {item.summary}
              </span>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
