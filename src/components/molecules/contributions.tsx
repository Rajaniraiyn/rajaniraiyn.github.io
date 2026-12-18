import { createTooltipController, Tooltip } from "@ui-sdk/solid/tooltip";
import { For, onSettled } from "solid-js";
import { github } from "@/data/synced.json";
import { platform } from "@/game/host";
import { TooltipCard } from "../atoms/tooltip-content";

const MOODS = [
  "😴 Sleepy",
  "🛋️ Lazy",
  "🏃 Active",
  "🧑‍💻 Busy",
  "🤩 Crazy",
] as const;
const LEVEL_BG = [
  "bg-level-0",
  "bg-level-1",
  "bg-level-2",
  "bg-level-3",
  "bg-level-4",
] as const;
const DAY = 86_400_000;

type Day = { date: string; count: number; level: number };

/** Days from the synced year, padded so each column is a Monday-to-Sunday week. */
function weeks() {
  const start = Date.parse(`${github.startDate}T00:00:00Z`);
  const days: (Day | null)[] = github.counts.map((count, index) => ({
    date: new Date(start + index * DAY).toISOString().slice(0, 10),
    count,
    level: github.levels[index] ?? 0,
  }));
  const lead = (new Date(start).getUTCDay() + 6) % 7;
  const padded = [...Array<null>(lead).fill(null), ...days];
  return Array.from({ length: Math.ceil(padded.length / 7) }, (_, week) =>
    padded.slice(week * 7, week * 7 + 7),
  );
}

const monthOf = (week: (Day | null)[]) => {
  const first = week.find((day) => day?.date.endsWith("-01"));
  return first
    ? new Date(`${first.date}T00:00:00Z`).toLocaleString("en", {
        month: "short",
        timeZone: "UTC",
      })
    : "";
};

/**
 * The last year of GitHub contributions, Monday-first, from data synced at build time.
 * One tooltip serves every day; each day is a wooden ledge in the game.
 */
export function Contributions() {
  const tooltip = createTooltipController<Day>();
  const columns = weeks();
  let scroller: HTMLDivElement | undefined;
  onSettled(() => {
    // Narrow screens show the latest weeks first.
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  });

  const show = (event: Event) => {
    const cell = (event.target as Element).closest<HTMLElement>("[data-date]");
    if (!cell) return;
    tooltip.open({
      anchor: cell,
      payload: {
        date: cell.dataset.date!,
        count: Number(cell.dataset.count),
        level: Number(cell.dataset.level),
      },
    });
  };

  return (
    <figure class="space-y-2">
      <div
        ref={scroller}
        class="overflow-x-auto pb-1 [scrollbar-width:thin]"
        onPointerOver={show}
        onPointerLeave={() => tooltip.close()}
      >
        <div
          role="img"
          aria-label={`${github.totalContributions.toLocaleString("en")} GitHub contributions in the last year`}
          class="grid w-max min-w-full grid-flow-col grid-rows-[auto_repeat(7,minmax(0,1fr))] gap-[3px] [grid-template-columns:auto] [grid-auto-columns:minmax(0.625rem,1fr)]"
        >
          <span />
          <For each={["Mon", "", "Wed", "", "Fri", "", ""]}>
            {(label) => (
              <span class="pr-1.5 text-[0.625rem] leading-none text-muted-foreground">
                {label}
              </span>
            )}
          </For>
          <For each={columns}>
            {(week) => (
              <>
                <span class="h-3 text-[0.625rem] leading-none whitespace-nowrap text-muted-foreground">
                  {monthOf(week)}
                </span>
                <For each={week}>
                  {(day) =>
                    day ? (
                      <span
                        ref={platform({ surface: "wood" })}
                        data-date={day.date}
                        data-count={day.count}
                        data-level={day.level}
                        class={`aspect-square rounded-[2px] outline-1 -outline-offset-1 outline-black/5 dark:outline-white/5 ${LEVEL_BG[day.level]}`}
                      />
                    ) : (
                      <span />
                    )
                  }
                </For>
              </>
            )}
          </For>
        </div>
      </div>
      <figcaption class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {github.totalContributions.toLocaleString("en")} contributions in the
          last year
        </span>
        <span class="flex items-center gap-1" aria-hidden="true">
          Less
          <For each={LEVEL_BG}>
            {(bg, level) => (
              <span
                title={MOODS[level()]}
                class={`size-2.5 rounded-[2px] ${bg}`}
              />
            )}
          </For>
          More
        </span>
      </figcaption>
      <Tooltip controller={tooltip}>
        <TooltipCard<Day> side="top">
          {(state) =>
            state.payload &&
            `${MOODS[state.payload.level]} • ${state.payload.count} • ${state.payload.date}`
          }
        </TooltipCard>
      </Tooltip>
    </figure>
  );
}
