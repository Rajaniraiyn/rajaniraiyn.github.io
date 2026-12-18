import { For } from "solid-js";
import type { Exploration } from "@/data/projects";
import { platform } from "@/game/platform";
import { Icon } from "../atoms/icon";

/** Side projects as link cards: two columns once the section is wide enough. */
export function LabGrid(props: { items: readonly Exploration[] }) {
  return (
    <ul class="grid gap-3 @lg:grid-cols-2">
      <For each={props.items}>
        {(item) => (
          <li {...platform("metal")} class="grid">
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              class="group space-y-1.5 rounded-2xl border border-border bg-card p-3.5 transition-colors corner-squircle hover:border-foreground/30 hover:bg-accent"
            >
              <span class="flex items-center justify-between gap-2">
                <span class="text-sm font-semibold group-hover:underline">
                  {item.name}
                </span>
                <Icon
                  name="arrow-up-right"
                  class="size-3.5 shrink-0 text-muted-foreground group-hover:text-foreground"
                />
              </span>
              <span class="block text-[11px] text-muted-foreground">
                {item.tag}
              </span>
              <span class="block text-xs leading-relaxed text-muted-foreground">
                {item.summary}
              </span>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
