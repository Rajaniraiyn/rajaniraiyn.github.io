import { Label } from "@ui-sdk/solid/label";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/solid/segmented-control";
import { Switch, SwitchThumb } from "@ui-sdk/solid/switch";
import { Toggle } from "@ui-sdk/solid/toggle";
import { createTooltipController, Tooltip } from "@ui-sdk/solid/tooltip";
import {
  createMemo,
  createSignal,
  flush,
  For,
  onSettled,
  Show,
} from "solid-js";
import { communityPulls, type Pull, pulls } from "@/data/upstream";
import {
  formatValue,
  METRICS,
  type Metric,
  OTHER,
  overview,
  pullTiles,
  SCALE_NOTE,
  type Size,
  TALL,
  type Tile,
  WIDE,
} from "@/lib/treemap";
import { Icon } from "../atoms/icon";
import { TooltipCard } from "../atoms/tooltip-content";
import {
  TreemapFrame,
  type TreemapView,
  UpstreamTable,
} from "./upstream-treemap";

const communityRepos = new Set(communityPulls.map((pull) => pull.repo)).size;
const employerPulls = pulls.filter((pull) => pull.employer);
const number = new Intl.NumberFormat("en");

/**
 * Every merged PR in other people's repos as a squarified treemap: a rect per repo sized by the
 * chosen metric, a rect per PR inside it. Employer open source is tinted, labelled and can be left
 * out; the summary line only ever counts community work. "View as list" swaps in a table.
 *
 * The home page prerenders this (default state) as static HTML, then mounts the live one when it
 * nears the viewport and removes the static copy; both render the same markup, so the swap is
 * invisible.
 */
export function UpstreamExplorer(props: {
  live?: boolean;
  /** The id of the prerendered copy to remove once this one is on the page. */
  replaces?: string;
}) {
  // The prerendered copy sits outside Solid's ownership (NoHydration), so take it out by hand.
  onSettled(() => {
    if (props.replaces) document.getElementById(props.replaces)?.remove();
  });
  const [metric, setMetric] = createSignal<Metric>("pulls");
  const [employer, setEmployer] = createSignal(true);
  const [list, setList] = createSignal(false);
  // The repo (or "Other") zoomed into, showing one tile per PR.
  const [zoom, setZoom] = createSignal<string | null>(null);
  const shown = createMemo(() => (employer() ? pulls : communityPulls));
  const zoomed = createMemo(() => {
    const key = zoom();
    if (!key) return null;
    if (key !== OTHER) return shown().filter((pull) => pull.repo === key);
    const counts = Map.groupBy(shown(), (pull) => pull.repo);
    return shown().filter(
      (pull) => !pull.employer && counts.get(pull.repo)!.length === 1,
    );
  });
  const view = (size: Size): TreemapView => {
    const inside = zoomed();
    return inside
      ? { size, tiles: pullTiles(inside, metric(), size), regions: [] }
      : { size, ...overview(shown(), metric(), size) };
  };
  const wide = createMemo(() => view(WIDE));
  const tall = createMemo(() => view(TALL));
  const tooltip = props.live ? createTooltipController<Tile>() : undefined;

  // Zooming swaps the whole map, so it crossfades as a view transition where there is one.
  const zoomTo = (key: string | null) => {
    tooltip?.close();
    const from = zoom();
    const apply = () => {
      setZoom(key);
      flush();
      // Zooming out returns focus to the repo it came from.
      if (!key && from)
        [
          ...document.querySelectorAll<HTMLElement>(
            `[data-tile="${CSS.escape(from)}"]`,
          ),
        ]
          .find((tile) => tile.offsetParent)
          ?.focus();
    };
    if (
      "startViewTransition" in document &&
      matchMedia("(prefers-reduced-motion: no-preference)").matches
    )
      document.startViewTransition(apply);
    else apply();
  };
  const zoomLabel = () => (zoom() === OTHER ? "Other repos" : (zoom() ?? ""));

  return (
    <div class="space-y-3">
      <p class="text-xs text-muted-foreground">
        {communityPulls.length} merged PRs across {communityRepos} community
        projects.
        <Show when={employer() && employerPulls.length}>
          {" "}
          Plus {employerPulls.length} in{" "}
          <span class="rounded-sm bg-employer px-1 text-foreground">
            {employerPulls[0]!.employer}
          </span>
          ’s open-source bot, my day job.
        </Show>
      </p>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SegmentedControl<Metric>
          aria-label="Size by"
          value={metric()}
          onValueChange={(value) => value && setMetric(value)}
        >
          <SegmentedControlIndicator />
          <For each={Object.entries(METRICS) as [Metric, string][]}>
            {([value, label]) => (
              <SegmentedControlItem value={value} class="px-2.5 text-xs">
                {label}
              </SegmentedControlItem>
            )}
          </For>
        </SegmentedControl>
        <Label class="flex items-center gap-2 text-xs text-muted-foreground">
          <Switch
            checked={employer()}
            onCheckedChange={(checked) => {
              setEmployer(checked);
              if (!checked && zoomed()?.some((pull) => pull.employer))
                setZoom(null);
            }}
          >
            <SwitchThumb />
          </Switch>
          Include employer OSS
        </Label>
        <Toggle
          pressed={list()}
          onPressedChange={setList}
          class="ml-auto h-8 text-xs"
        >
          <Icon name={list() ? "layout-grid" : "list"} class="size-3.5" />
          {list() ? "View as map" : "View as list"}
        </Toggle>
      </div>
      <Show when={!list()} fallback={<UpstreamTable pulls={shown()} />}>
        <div class="flex min-h-7 items-center justify-between gap-3 text-xs text-muted-foreground">
          <Show
            when={zoom()}
            fallback={<span>Select a repo to see its PRs.</span>}
          >
            <button
              type="button"
              onClick={() => zoomTo(null)}
              class="inline-flex items-center gap-1 hover:text-foreground"
            >
              <Icon name="arrow-left" class="size-3.5" />
              All repos
              <span class="text-foreground">/ {zoomLabel()}</span>
            </button>
          </Show>
          <span>{SCALE_NOTE[metric()]}</span>
        </div>
        <TreemapFrame
          wide={wide()}
          tall={tall()}
          metric={metric()}
          tooltip={tooltip}
          onZoom={(key) => zoomTo(key)}
          onBack={zoom() ? () => zoomTo(null) : undefined}
        />
        <UpstreamTable pulls={shown()} class="sr-only" />
      </Show>
      <Show when={tooltip}>
        {(controller) => (
          <Tooltip controller={controller()} delay={0} closeDelay={0}>
            <TooltipCard<Tile> side="top" class="pointer-events-none">
              {(state) => (
                <Show when={state.payload}>
                  {(tile) => <TileDetails tile={tile()} />}
                </Show>
              )}
            </TooltipCard>
          </Tooltip>
        )}
      </Show>
    </div>
  );
}

/** A tile's raw numbers: the PR itself, or a repo's totals. */
function TileDetails(props: { tile: Tile }) {
  const sum = (key: "additions" | "deletions" | "commits") =>
    props.tile.pulls.reduce((total, pull: Pull) => total + pull[key], 0);
  return (
    <>
      <p class="flex items-center gap-1.5 font-semibold">
        {props.tile.pull ? props.tile.pull.repo : props.tile.label}
        <Show when={props.tile.employer}>
          {(name) => (
            <span class="rounded-sm bg-employer px-1 font-normal">
              {name()}
            </span>
          )}
        </Show>
      </p>
      <Show when={props.tile.pull}>
        {(pull) => (
          <p>
            {pull().title} #{pull().number}
          </p>
        )}
      </Show>
      <p class="text-muted-foreground tabular-nums">
        <Show when={!props.tile.pull}>
          {formatValue(props.tile.pulls.length, "pulls")} ·{" "}
        </Show>
        +{number.format(sum("additions"))} −{number.format(sum("deletions"))} ·{" "}
        {formatValue(sum("commits"), "commits")}
      </p>
      <Show when={!props.tile.pull}>
        <p class="text-muted-foreground">Select to see each PR.</p>
      </Show>
    </>
  );
}
