import { Label } from "@ui-sdk/solid/label";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/solid/segmented-control";
import { Switch, SwitchThumb } from "@ui-sdk/solid/switch";
import { Toggle } from "@ui-sdk/solid/toggle";
import { createTooltipController, Tooltip } from "@ui-sdk/solid/tooltip";
import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { communityPulls, type Pull, pulls } from "@/data/upstream";
import {
  formatValue,
  layoutTreemap,
  METRICS,
  type Metric,
  TALL,
  WIDE,
} from "@/lib/treemap";
import { Icon } from "../atoms/icon";
import { TooltipCard } from "../atoms/tooltip-content";
import { TreemapFrame, UpstreamTable } from "./upstream-treemap";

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
  const shown = createMemo(() => (employer() ? pulls : communityPulls));
  const wide = createMemo(() => layoutTreemap(shown(), metric(), WIDE));
  const tall = createMemo(() => layoutTreemap(shown(), metric(), TALL));
  const tooltip = props.live ? createTooltipController<Pull>() : undefined;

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
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <SegmentedControl<Metric>
          aria-label="Size by"
          value={metric()}
          onValueChange={(value) => value && setMetric(value)}
          class="text-xs"
        >
          <SegmentedControlIndicator />
          <For each={Object.entries(METRICS) as [Metric, string][]}>
            {([value, label]) => (
              <SegmentedControlItem value={value}>{label}</SegmentedControlItem>
            )}
          </For>
        </SegmentedControl>
        <div class="flex items-center gap-4">
          <Label class="flex items-center gap-2 text-xs text-muted-foreground">
            <Switch checked={employer()} onCheckedChange={setEmployer}>
              <SwitchThumb />
            </Switch>
            Include employer OSS
          </Label>
          <Toggle
            pressed={list()}
            onPressedChange={setList}
            class="h-7 gap-1 px-2 text-xs"
          >
            <Icon name={list() ? "layout-grid" : "list"} class="size-3.5" />
            {list() ? "View as map" : "View as list"}
          </Toggle>
        </div>
      </div>
      <Show when={!list()} fallback={<UpstreamTable pulls={shown()} />}>
        <TreemapFrame
          wide={wide()}
          tall={tall()}
          pulls={pulls}
          metric={metric()}
          tooltip={tooltip}
        />
        <UpstreamTable pulls={shown()} class="sr-only" />
      </Show>
      <Show when={tooltip}>
        {(controller) => (
          <Tooltip controller={controller()} delay={0} closeDelay={0}>
            <TooltipCard<Pull> side="top" class="pointer-events-none">
              {(state) => (
                <Show when={state.payload}>
                  {(pull) => (
                    <>
                      <p class="flex items-center gap-1.5 font-semibold">
                        {pull().repo}
                        <Show when={pull().employer}>
                          {(name) => (
                            <span class="rounded-sm bg-employer px-1 font-normal">
                              {name()}
                            </span>
                          )}
                        </Show>
                      </p>
                      <p>{pull().title}</p>
                      <p class="text-muted-foreground tabular-nums">
                        +{number.format(pull().additions)} −
                        {number.format(pull().deletions)} ·{" "}
                        {formatValue(pull().commits, "commits")} · #
                        {pull().number}
                      </p>
                    </>
                  )}
                </Show>
              )}
            </TooltipCard>
          </Tooltip>
        )}
      </Show>
    </div>
  );
}
