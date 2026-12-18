import { For } from "solid-js";
import type { Exploration } from "@/data/projects";
import { platform } from "@/game/platform";
import { Icon } from "../atoms/icon";

/** Side projects as link cards: two columns once the section is wide enough. */
export function LabGrid(props: { items: readonly Exploration[] }) {
  return (
    <ul class="grid gap-2 @xl:grid-cols-2">
      <For each={props.items}>
        {(item) => (
          <li {...platform("metal")} class="grid">
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              class="group flex flex-col gap-1 surface surface-link px-4 py-3"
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
              <span class="block text-xs text-muted-foreground">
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
