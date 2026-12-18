import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/solid/meter";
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
 * The tools I use, as a grid of logos sharing one tooltip: name, what I use it for, and how well I
 * know it. In the game, standing on a logo opens its tooltip.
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
        <TooltipCard<Stack> side="top">
          {(state) => (
            <div class="space-y-2 py-1">
              <div class="space-y-1">
                <p class="text-sm font-semibold">{state.payload?.name}</p>
                <p class="leading-relaxed text-muted-foreground">
                  {state.payload?.description}
                </p>
              </div>
              <Meter
                value={Math.round((state.payload?.proficiency ?? 0) * 100)}
                aria-label="Proficiency"
              >
                <MeterTrack class="h-1.5 overflow-hidden rounded-full bg-muted">
                  <MeterIndicator class="h-full w-(--meter-value) rounded-full bg-linear-to-r from-muted-foreground to-foreground" />
                </MeterTrack>
              </Meter>
            </div>
          )}
        </TooltipCard>
      </Tooltip>
    </div>
  );
}
