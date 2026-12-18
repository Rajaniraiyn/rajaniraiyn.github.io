import { For } from "solid-js";
import type { Stack } from "@/data/stack";
import { platform } from "@/game/platform";
import { BrandIcon } from "../atoms/brand-icon";

export const grid = "grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2";
export const cell =
  "block aspect-square h-auto cursor-help rounded-xl border-0 bg-transparent p-0 transition-transform duration-150 hover:scale-105 focus-visible:scale-105";

/** The grid without tooltips, for the prerendered page: the logos and their names, no popup code. */
export function StackIcons(props: { items: readonly Stack[] }) {
  return (
    <ul class={grid}>
      <For each={props.items}>
        {(item) => (
          <li {...platform("wood")} data-stack={item.name} class={cell}>
            <BrandIcon
              name={item.icon}
              size={48}
              class="size-full"
              alt={item.name}
            />
          </li>
        )}
      </For>
    </ul>
  );
}
