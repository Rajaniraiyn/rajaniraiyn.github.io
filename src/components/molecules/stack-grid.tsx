import {
  createTooltipController,
  Tooltip,
  TooltipTrigger,
} from "@ui-sdk/solid/tooltip";
import { For, onSettled } from "solid-js";
import type { Stack } from "@/data/stack";
import { PLATFORM_ENTER, PLATFORM_LEAVE, platform } from "@/game/platform";
import { BrandIcon } from "../atoms/brand-icon";
import { TooltipCard } from "../atoms/tooltip-content";
import { cell, grid } from "./stack-icons";

/**
 * The tools I use, as a grid of logos sharing one ui-sdk tooltip (one controller, so moving between
 * logos swaps it instantly): the name and one short line. Every logo is a focusable trigger. The
 * tooltip ignores the pointer, so it never covers the logos around it. In the game, standing on a
 * logo opens its tooltip.
 */
export function StackGrid(props: { items: readonly Stack[] }) {
  const tooltip = createTooltipController<Stack>();
  let list: HTMLDivElement | undefined;
  onSettled(() => {
    const listening = new AbortController();
    list?.addEventListener(
      PLATFORM_ENTER,
      (event) => {
        const target = (event.target as Element).closest<HTMLElement>(
          "[data-stack]",
        );
        const item = props.items.find(
          (entry) => entry.name === target?.dataset.stack,
        );
        if (target && item) tooltip.open({ payload: item, anchor: target });
      },
      listening,
    );
    list?.addEventListener(PLATFORM_LEAVE, () => tooltip.close(), listening);
    return () => listening.abort();
  });
  return (
    <div ref={list} class={grid}>
      <For each={props.items}>
        {(item) => (
          <TooltipTrigger
            controller={tooltip}
            payload={item}
            aria-label={item.name}
            data-stack={item.name}
            {...platform("wood")}
            render={(part) =>
              item.link ? (
                <a
                  {...part}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              ) : (
                <span {...part} tabindex="0" />
              )
            }
            class={cell}
          >
            <BrandIcon name={item.icon} size={48} class="size-full" />
          </TooltipTrigger>
        )}
      </For>
      <Tooltip controller={tooltip} delay={0} closeDelay={0} type="description">
        <TooltipCard<Stack> side="top" class="pointer-events-none">
          {(state) => (
            <>
              <p class="font-semibold">{state.payload?.name}</p>
              <p class="text-muted-foreground">{state.payload?.description}</p>
            </>
          )}
        </TooltipCard>
      </Tooltip>
    </div>
  );
}
