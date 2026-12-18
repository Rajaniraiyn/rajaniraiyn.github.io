import { For } from "solid-js";
import { github } from "@/data/synced.json";
import { platform } from "@/game/platform";
import { levels, thresholds } from "@/lib/levels";

const LEVEL = [
  "bg-level-0",
  "bg-level-1",
  "bg-level-2",
  "bg-level-3",
  "bg-level-4",
  "bg-level-5",
  "bg-level-6",
] as const;
const dayLevels = levels(github.counts);
const legend = thresholds(github.counts);
const DAY = 86_400_000;
const total = github.totalContributions.toLocaleString("en");

type Day = { date: string; count: number; level: number };

/** The synced year as Monday-to-Sunday columns, padded before the first day. */
function weeks() {
  const start = Date.parse(`${github.startDate}T00:00:00Z`);
  const days: (Day | null)[] = github.counts.map((count, index) => ({
    date: new Date(start + index * DAY).toISOString().slice(0, 10),
    count,
    level: dayLevels[index] ?? 0,
  }));
  const padded = [
    ...Array<null>((new Date(start).getUTCDay() + 6) % 7).fill(null),
    ...days,
  ];
  return Array.from({ length: Math.ceil(padded.length / 7) }, (_, week) =>
    padded.slice(week * 7, week * 7 + 7),
  );
}

const monthName = new Intl.DateTimeFormat("en", {
  month: "short",
  timeZone: "UTC",
});
/** The month a week starts, labelled over the week holding its first day. */
const month = (week: (Day | null)[]) => {
  const first = week.find((day) => day?.date.endsWith("-01"));
  return first ? monthName.format(new Date(`${first.date}T00:00:00Z`)) : "";
};

/**
 * A year of GitHub contributions from data synced at build time: plain HTML, prerendered, so it's
 * in the first paint and costs no hydration. Narrow screens scroll it, starting at the latest week
 * (the scroller is right-to-left). The tooltip comes later, from `contributions-tooltip.tsx`.
 */
export function Contributions() {
  return (
    <figure id="contributions" class="space-y-2">
      <div dir="rtl" class="overflow-x-auto [scrollbar-width:none]">
        <div
          dir="ltr"
          role="img"
          {...platform("grass")}
          aria-label={`${total} GitHub contributions in the last year`}
          class="grid w-full min-w-fit grid-flow-col grid-rows-[auto_repeat(7,auto)] gap-(--gap) [--cell:0.5625rem] [--gap:3px] [grid-auto-columns:minmax(var(--cell),1fr)] [grid-template-columns:auto]"
        >
          <span />
          <For each={["Mon", "", "Wed", "", "Fri", "", ""]}>
            {(label) => (
              <span class="flex items-center pr-1 text-[0.625rem] leading-none text-muted-foreground">
                {label}
              </span>
            )}
          </For>
          <For each={weeks()}>
            {(week) => (
              <>
                <span class="h-3 overflow-visible text-[0.625rem] leading-none whitespace-nowrap text-muted-foreground">
                  {month(week)}
                </span>
                <For each={week}>
                  {(day) =>
                    day ? (
                      <span
                        data-date={day.date}
                        data-count={day.count}
                        data-level={day.level}
                        class={`aspect-square rounded-[2px] ${LEVEL[day.level]}`}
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
        <span>{total} contributions in the last year</span>
        {/* Log scale: each swatch says the fewest contributions it stands for. */}
        <span class="flex items-center gap-1">
          Less
          <For each={LEVEL}>
            {(bg, level) => (
              <span
                title={level() ? `${legend[level()]}+` : "None"}
                class={`size-2.5 rounded-[2px] ${bg}`}
              />
            )}
          </For>
          More
          <span class="sr-only">
            , on a log scale:{" "}
            {legend
              .slice(1)
              .map((min) => `${min}+`)
              .join(", ")}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
