import { For } from "solid-js";
import type { Stack } from "@/data/stack";
import { platform } from "@/game/host";
import { BrandIcon } from "../atoms/brand-icon";

export const grid =
  "grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-3 px-2";
export const cell =
  "grid aspect-square place-items-center rounded-xl p-1.5 transition-[background-color,scale] hover:scale-110 hover:bg-accent";

/** The grid without tooltips, for the prerendered page: the logos and their names, no popup code. */
export function StackIcons(props: { items: readonly Stack[] }) {
  return (
    <ul class={grid}>
      <For each={props.items}>
        {(item) => (
          <li ref={platform({ surface: "wood" })} class={cell}>
            <BrandIcon
              name={item.icon}
              size={36}
              class="size-9"
              alt={item.name}
            />
          </li>
        )}
      </For>
    </ul>
  );
}
