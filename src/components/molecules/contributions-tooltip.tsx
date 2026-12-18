import { createTooltipController, Tooltip } from "@ui-sdk/solid/tooltip";
import { onSettled } from "solid-js";
import { TooltipCard } from "../atoms/tooltip-content";
import { MOODS } from "./contributions";

type Day = { date: string; count: number; level: number };

/**
 * Hover and focus details for the prerendered calendar: one shared tooltip, wired to the static
 * grid by event delegation, so the grid itself never hydrates.
 */
export function ContributionsTooltip(props: { for: string }) {
  const tooltip = createTooltipController<Day>();
  onSettled(() => {
    const calendar = document.getElementById(props.for);
    if (!calendar) return;
    const listening = new AbortController();
    calendar.addEventListener(
      "pointerover",
      (event) => {
        const cell = (event.target as Element).closest<HTMLElement>(
          "[data-date]",
        );
        if (!cell) return;
        tooltip.open({
          anchor: cell,
          payload: {
            date: cell.dataset.date!,
            count: Number(cell.dataset.count),
            level: Number(cell.dataset.level),
          },
        });
      },
      listening,
    );
    calendar.addEventListener("pointerleave", () => tooltip.close(), listening);
    return () => listening.abort();
  });
  return (
    <Tooltip controller={tooltip} delay={0} closeDelay={0}>
      <TooltipCard<Day> side="top">
        {(state) =>
          state.payload &&
          `${MOODS[state.payload.level]} • ${state.payload.count} • ${state.payload.date}`
        }
      </TooltipCard>
    </Tooltip>
  );
}
