import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/solid/segmented-control";
import { createTooltipController, Tooltip } from "@ui-sdk/solid/tooltip";
import {
  createMemo,
  createSignal,
  createUniqueId,
  For,
  onSettled,
  Show,
} from "solid-js";
import {
  loadTitles,
  pullsUrl,
  pullUrl,
  type UpstreamPull,
  upstreamRepos,
} from "@/data/upstream";
import { platform } from "@/game/platform";
import {
  formatValue,
  type Group,
  groups,
  layout,
  METRICS,
  type Metric,
  type Rect,
  SCALE_NOTE,
  scaled,
  shader,
  total,
  value,
} from "@/lib/upstream-layout";
import { TooltipCard } from "../atoms/tooltip-content";

const tiles = groups(upstreamRepos);
const allPulls = tiles.flatMap((group) => group.pulls);
const plain = new Intl.NumberFormat("en");

// The wide map's virtual box; the figure keeps its aspect ratio, so nothing stretches.
const BOX: Rect = { x: 0, y: 0, width: 960, height: 440 };
const percent = (rect: Rect) => ({
  left: `${(rect.x / BOX.width) * 100}%`,
  top: `${(rect.y / BOX.height) * 100}%`,
  width: `${(rect.width / BOX.width) * 100}%`,
  height: `${(rect.height / BOX.height) * 100}%`,
});

// A PR's colour: one of five steps of its ramp (community green, employer blue).
const heat = (pull: UpstreamPull, step: number) =>
  `var(--ui-heat${pull.employer ? "-employer" : ""}-${step})`;

type Payload =
  | { kind: "group"; group: Group }
  | { kind: "pull"; pull: UpstreamPull; title?: string };

/**
 * Upstream work as a map: each repo a tile in a spiral (biggest first), packed with one cell per
 * merged PR, sized and shaded by the chosen metric. Wide containers get the map; narrow ones a
 * ranked list of the same tiles as bars, so every repo stays named. Server-rendered as plain HTML
 * and SVG; live, one control switches the metric and one shared tooltip, wired by event
 * delegation, gives the raw numbers. Each repo's label links to its PRs on GitHub.
 */
export function UpstreamMap(props: {
  /** The id of the prerendered copy to remove once this one is on the page. */
  replaces?: string;
}) {
  const [metric, setMetric] = createSignal<Metric>("pulls");
  const map = createMemo(() => layout(tiles, metric(), BOX));
  const shade = createMemo(() => shader(allPulls, metric()));
  const kind = (pull: UpstreamPull) =>
    pull.employer ? "employer" : "community";
  const biggest = createMemo(() =>
    Math.max(
      ...tiles.map((group) => scaled(total(group.pulls, metric()), metric())),
    ),
  );
  const amount = (group: Group) =>
    formatValue(total(group.pulls, metric()), metric());

  const sheen = createUniqueId();
  const tooltip = createTooltipController<Payload>();
  let root: HTMLDivElement | undefined;
  onSettled(() => {
    // The prerendered copy sits outside Solid's ownership (NoHydration), so take it out by hand.
    if (props.replaces) document.getElementById(props.replaces)?.remove();
    if (!root) return;
    const listening = new AbortController();
    let shown: UpstreamPull | undefined;
    const show = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      const cell = target.closest<HTMLElement | SVGElement>("[data-pull]");
      const label = target.closest<HTMLElement>("[data-group]");
      if (cell) {
        const pull = allPulls[Number(cell.dataset.pull)]!;
        shown = pull;
        tooltip.open({ anchor: cell, payload: { kind: "pull", pull } });
        void loadTitles().then((titles) => {
          const title = titles.get(pullUrl(pull));
          if (title && shown === pull)
            tooltip.open({
              anchor: cell,
              payload: { kind: "pull", pull, title },
            });
        });
      } else if (label) {
        shown = undefined;
        const group = tiles.find((entry) => entry.key === label.dataset.group)!;
        tooltip.open({ anchor: label, payload: { kind: "group", group } });
      }
    };
    root.addEventListener(
      "pointerover",
      (event) => show(event.target),
      listening,
    );
    root.addEventListener("focusin", (event) => show(event.target), listening);
    root.addEventListener("pointerleave", () => tooltip.close(), listening);
    root.addEventListener("focusout", () => tooltip.close(), listening);
    return () => listening.abort();
  });

  return (
    <div ref={root} class="@container space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<Metric>
          aria-label="Size by"
          value={metric()}
          onValueChange={(next) => {
            if (!next) return;
            tooltip.close();
            setMetric(next);
          }}
        >
          <SegmentedControlIndicator />
          <For each={Object.entries(METRICS) as [Metric, string][]}>
            {([key, label]) => (
              <SegmentedControlItem value={key} class="px-2.5 text-xs">
                {label}
              </SegmentedControlItem>
            )}
          </For>
        </SegmentedControl>
        <span class="text-xs text-muted-foreground">
          {SCALE_NOTE[metric()]}
        </span>
      </div>

      {/* Wide: the map. */}
      <figure
        {...platform("plate")}
        class="relative m-0 hidden aspect-[960/440] @xl:block"
        aria-hidden="true"
      >
        <svg
          viewBox={`0 0 ${BOX.width} ${BOX.height}`}
          class="absolute inset-0 size-full"
        >
          <defs>
            <linearGradient id={sheen} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="white" stop-opacity="0.14" />
              <stop offset="1" stop-color="black" stop-opacity="0.1" />
            </linearGradient>
          </defs>
          <For each={map().groups}>
            {(entry) => (
              <rect
                x={entry.rect.x}
                y={entry.rect.y}
                width={entry.rect.width}
                height={entry.rect.height}
                rx="6"
                class="fill-card stroke-border transition-all duration-500 ease-out motion-reduce:transition-none"
              />
            )}
          </For>
          <For each={allPulls}>
            {(pull, index) => {
              const rect = () => map().cells.get(pull)!;
              return (
                <g
                  data-pull={index()}
                  class="transition-transform duration-500 ease-out hover:brightness-125 motion-reduce:transition-none"
                >
                  <rect
                    x={rect().x + 0.75}
                    y={rect().y + 0.75}
                    width={Math.max(rect().width - 1.5, 0.5)}
                    height={Math.max(rect().height - 1.5, 0.5)}
                    rx="2"
                    class="transition-all duration-500 ease-out motion-reduce:transition-none"
                    style={{ fill: heat(pull, shade()(pull)) }}
                  />
                  <rect
                    x={rect().x + 0.75}
                    y={rect().y + 0.75}
                    width={Math.max(rect().width - 1.5, 0.5)}
                    height={Math.max(rect().height - 1.5, 0.5)}
                    rx="2"
                    fill={`url(#${sheen})`}
                    class="pointer-events-none transition-all duration-500 ease-out motion-reduce:transition-none"
                  />
                </g>
              );
            }}
          </For>
        </svg>
        <For each={map().groups}>
          {(entry) => (
            <div
              class="upstream-label pointer-events-none absolute overflow-hidden p-1.5 transition-all duration-500 ease-out motion-reduce:transition-none"
              style={percent(entry.rect)}
            >
              <a
                href={
                  entry.group.repos.length === 1
                    ? pullsUrl(entry.group.key)
                    : undefined
                }
                target="_blank"
                rel="noopener noreferrer"
                data-group={entry.group.key}
                tabindex="-1"
                class="upstream-label-chip pointer-events-auto inline-flex max-w-full flex-col rounded-md bg-background/85 px-1.5 py-1 text-xs leading-tight shadow-sm backdrop-blur-sm"
              >
                <span class="truncate font-semibold">{entry.group.label}</span>
                <span class="upstream-label-value truncate text-muted-foreground tabular-nums">
                  {amount(entry.group)}
                </span>
              </a>
            </div>
          )}
        </For>
      </figure>

      {/* Narrow: the same tiles as ranked bars, every repo named. Wide: the accessible list. */}
      <div class="@xl:sr-only @xl:focus-within:not-sr-only">
        <ol
          class="grid gap-2.5"
          aria-label="Merged pull requests by repository"
        >
          <For each={tiles}>
            {(group) => (
              <li class="grid gap-1">
                <a
                  href={
                    group.repos.length === 1 ? pullsUrl(group.key) : undefined
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  data-group={group.key}
                  class="flex min-h-6 items-baseline justify-between gap-3 text-xs"
                >
                  <span class="truncate font-semibold">
                    {group.repos.length === 1 ? group.key : group.label}
                    <Show when={group.employer}>
                      <span class="ml-1.5 rounded-sm bg-employer px-1 font-normal">
                        employer
                      </span>
                    </Show>
                  </span>
                  <span class="shrink-0 text-muted-foreground tabular-nums">
                    {amount(group)}
                  </span>
                </a>
                <span
                  aria-hidden="true"
                  class="flex h-3 min-w-6 gap-px overflow-hidden rounded-sm transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{
                    width: `${(scaled(total(group.pulls, metric()), metric()) / biggest()) * 100}%`,
                  }}
                >
                  <For each={group.pulls}>
                    {(pull) => (
                      <span
                        data-pull={allPulls.indexOf(pull)}
                        class="min-w-px"
                        style={{
                          "background-color": heat(pull, shade()(pull)),
                          flex: `${Math.max(scaled(value(pull, metric()), metric()), 0.3)} 1 0`,
                        }}
                      />
                    )}
                  </For>
                </span>
              </li>
            )}
          </For>
        </ol>
      </div>

      <Tooltip controller={tooltip} delay={0} closeDelay={0}>
        <TooltipCard<Payload> side="top">
          {(state) => (
            <Show when={state.payload}>
              {(payload) => <Details payload={payload()} />}
            </Show>
          )}
        </TooltipCard>
      </Tooltip>
    </div>
  );
}

/** Raw numbers: a repo's (or the small projects') totals, or one PR. */
function Details(props: { payload: Payload }) {
  const sum = (key: "additions" | "deletions" | "commits") =>
    pulls().reduce((all, pull) => all + pull[key], 0);
  const pulls = () =>
    props.payload.kind === "group"
      ? props.payload.group.pulls
      : [props.payload.pull];
  const group = () =>
    props.payload.kind === "group" ? props.payload.group : undefined;
  const heading = () => {
    const payload = props.payload;
    if (payload.kind === "pull")
      return `${payload.pull.repo} #${payload.pull.number}`;
    return payload.group.repos.length === 1
      ? payload.group.key
      : payload.group.label;
  };
  return (
    <>
      <p class="flex flex-wrap items-center gap-1.5 font-semibold">
        {heading()}
        <Show when={pulls()[0]?.employer}>
          {(name) => (
            <span class="rounded-sm bg-employer px-1 font-normal">
              {name()}
            </span>
          )}
        </Show>
      </p>
      <Show when={props.payload.kind === "pull" && props.payload.title}>
        {(title) => <p>{title()}</p>}
      </Show>
      <p class="text-muted-foreground tabular-nums">
        <Show when={group()}>{formatValue(pulls().length, "pulls")} · </Show>
        {formatValue(sum("commits"), "commits")} · +
        {plain.format(sum("additions"))} −{plain.format(sum("deletions"))}
      </p>
      <Show when={group()?.repos.length === 1 && group()!.repos[0]!.note}>
        {(note) => <p class="text-muted-foreground">{note()}</p>}
      </Show>
      <Show when={(group()?.repos.length ?? 0) > 1}>
        <p class="text-muted-foreground">
          {group()!
            .repos.map((repo) => repo.name)
            .join(", ")}
        </p>
      </Show>
    </>
  );
}
