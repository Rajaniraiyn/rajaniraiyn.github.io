import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/solid/meter";
import {
  createTooltipController,
  Tooltip,
  TooltipTrigger,
} from "@ui-sdk/solid/tooltip";
import { For } from "solid-js";
import type { Stack } from "@/data/stack";
import { platform } from "@/game/host";
import { BrandIcon } from "../atoms/brand-icon";
import { cell, grid } from "./stack-icons";
import { TooltipCard } from "../atoms/tooltip-content";

/**
 * The tools I use, as a grid of logos sharing one tooltip: name, what I use it for, and how well I know it.
 * In the game, standing on a logo opens its tooltip.
 */
export function StackGrid(props: { items: readonly Stack[] }) {
  const tooltip = createTooltipController<Stack>();
  return (
    <div class={grid}>
      <For each={props.items}>
        {(item) => (
          <TooltipTrigger
            controller={tooltip}
            payload={item}
            aria-label={item.name}
            ref={platform({
              surface: "wood",
              events: {
                onPlayerEnter: ({ element }) =>
                  tooltip.open({ payload: item, anchor: element as Element }),
                onPlayerLeave: () => tooltip.close(),
              },
            })}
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
            <BrandIcon name={item.icon} size={36} class="size-9" />
          </TooltipTrigger>
        )}
      </For>
      <Tooltip controller={tooltip} delay={150} type="description">
        <TooltipCard<Stack> side="bottom">
          {(state) => (
            <div class="space-y-1.5">
              <p class="font-semibold">{state.payload?.name}</p>
              <p class="opacity-80">{state.payload?.description}</p>
              <Meter
                value={state.payload?.proficiency ?? 0}
                aria-label="Proficiency"
                class="flex items-center gap-2"
              >
                <MeterTrack class="h-1 flex-1 overflow-hidden rounded-full bg-background/20">
                  <MeterIndicator class="h-full w-(--meter-value) rounded-full bg-background transition-[width]" />
                </MeterTrack>
                <span class="tabular-nums opacity-80">
                  {state.payload?.proficiency}%
                </span>
              </Meter>
            </div>
          )}
        </TooltipCard>
      </Tooltip>
    </div>
  );
}
