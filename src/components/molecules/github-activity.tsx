import { createSignal, For } from "solid-js";
import synced from "@/data/synced.json";

const DAY_MS = 86_400_000;
const formatDate = (startMs: number, offset: number) =>
  new Date(startMs + offset * DAY_MS).toISOString().slice(0, 10);

const CELL = 10;
const GAP = 3;
const STEP = CELL + GAP;

interface DayCell {
  readonly date: string;
  readonly count: number;
  readonly level: number;
  readonly week: number;
  readonly day: number;
}

const buildDays = (): {
  days: DayCell[];
  weeks: number;
  activeDays: number;
} => {
  const { startDate, counts } = synced.github;
  const startMs = Date.parse(`${startDate}T00:00:00Z`);
  const nonZero = counts.filter((n) => n > 0).sort((a, b) => a - b);
  const at = (p: number) =>
    nonZero[Math.min(nonZero.length - 1, Math.floor(nonZero.length * p))] ?? 1;

  const q1 = at(0.25);
  const q2 = at(0.5);
  const q3 = at(0.8);

  const levelFor = (n: number) => {
    if (n <= 0) return 0;
    if (n <= q1) return 1;
    if (n <= q2) return 2;
    if (n <= q3) return 3;
    return 4;
  };

  const days: DayCell[] = counts.map((count, index) => ({
    date: formatDate(startMs, index),
    count,
    level: levelFor(count),
    week: Math.floor(index / 7),
    day: index % 7,
  }));

  return {
    days,
    weeks: Math.ceil(counts.length / 7),
    activeDays: nonZero.length,
  };
};

const { days, weeks, activeDays } = buildDays();
const width = weeks * STEP - GAP;
const height = 7 * STEP - GAP;

const LEVEL_FILL = [
  "fill-muted",
  "fill-emerald-200 dark:fill-emerald-950",
  "fill-emerald-400 dark:fill-emerald-700",
  "fill-emerald-500 dark:fill-emerald-500",
  "fill-emerald-700 dark:fill-emerald-300",
] as const;

export function GitHubActivity() {
  const [active, setActive] = createSignal<DayCell | undefined>(undefined);
  const { totalContributions, currentStreak, longestStreak } = synced.github;

  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground tabular-nums">
        <span>
          <strong class="font-medium text-foreground">
            {totalContributions.toLocaleString("en-US")}
          </strong>{" "}
          contributions · {activeDays} active days · {currentStreak}d streak
          (best {longestStreak}d)
        </span>
        <span class="truncate text-foreground">
          {active()
            ? `${active()!.date} · ${active()!.count}`
            : `Updated ${synced.syncedAt}`}
        </span>
      </div>

      <div
        role="region"
        aria-label={`GitHub contributions: ${totalContributions} across ${activeDays} active days`}
        tabindex="0"
        class="overflow-x-auto pb-1"
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label={`53-week GitHub contribution grid totaling ${totalContributions} contributions`}
          class="block h-auto min-w-[660px]"
          onMouseLeave={() => setActive(undefined)}
        >
          <For each={days}>
            {(cell) => (
              <rect
                x={cell.week * STEP}
                y={cell.day * STEP}
                width={CELL}
                height={CELL}
                rx="2"
                class={`${LEVEL_FILL[cell.level]} cursor-pointer transition-opacity hover:opacity-75`}
                onMouseEnter={() => setActive(cell)}
                onClick={() => setActive(cell)}
              >
                <title>
                  {`${cell.count} ${cell.count === 1 ? "contribution" : "contributions"} on ${cell.date}`}
                </title>
              </rect>
            )}
          </For>
        </svg>
      </div>

      <div class="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
        <span>Less</span>
        <div class="flex items-center gap-1" aria-hidden="true">
          <For each={LEVEL_FILL}>
            {(fill) => (
              <svg viewBox="0 0 10 10" width="10" height="10" class="block">
                <rect width="10" height="10" rx="2" class={fill} />
              </svg>
            )}
          </For>
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
