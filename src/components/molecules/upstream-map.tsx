import type { JSX } from "@solidjs/web";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/solid/segmented-control";
import {
  createTooltipController,
  Tooltip,
  type TooltipController,
  TooltipTrigger,
} from "@ui-sdk/solid/tooltip";
import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { cn } from "@site/cn";
import { pulls } from "@/data/upstream";
import { platform } from "@/game/platform";
import {
  formatValue,
  METRICS,
  type Metric,
  type Repo,
  repos,
  SCALE_NOTE,
  weigh,
} from "@/lib/spiral";
import { Icon } from "../atoms/icon";
import { TooltipCard } from "../atoms/tooltip-content";

const all = repos(pulls);
const plain = new Intl.NumberFormat("en");
const pullsOf = (repo: string) =>
  `https://github.com/${repo}/pulls?q=${encodeURIComponent("is:pr author:Rajaniraiyn is:merged")}`;

// A quarter turn per level, starting along the long side: wide containers split columns first,
// tall ones rows. Literal strings so Tailwind sees every class.
const turn = (depth: number) =>
  cn(
    "flex min-h-0 min-w-0 gap-1 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none",
    depth % 4 === 0 && "flex-col @lg:flex-row",
    depth % 4 === 1 && "flex-row @lg:flex-col",
    depth % 4 === 2 && "flex-col-reverse @lg:flex-row-reverse",
    depth % 4 === 3 && "flex-row-reverse @lg:flex-col-reverse",
  );

/** The spiral's fixed order: largest by merged PRs first. */
const ORDER = weigh(all, "pulls").map((entry) => entry.repo);

/**
 * Upstream work as a spiral of repo tiles: the biggest takes its share of the box, the next its
 * share of the rest at a quarter turn, winding inward. Nested flexbox does the layout, so it is
 * plain HTML when prerendered. Live, one control picks the metric (tiles grow and shrink in place)
 * and a tooltip gives each repo's numbers; tiles link to the PRs.
 */
export function UpstreamMap(props: {
  live?: boolean;
  /** The id of the prerendered copy to remove once this one is on the page. */
  replaces?: string;
}) {
  // The prerendered copy sits outside Solid's ownership (NoHydration), so take it out by hand.
  onSettled(() => {
    if (props.replaces) document.getElementById(props.replaces)?.remove();
  });
  const [metric, setMetric] = createSignal<Metric>("pulls");
  // Each repo's weight for the current metric. The spiral's order and nesting stay fixed (by PRs),
  // so a metric change only changes flex-grow, which CSS animates in place.
  const weights = createMemo(
    () =>
      new Map(weigh(all, metric()).map((entry) => [entry.repo, entry.weight])),
  );
  const weight = (list: readonly Repo[]) =>
    list.reduce((sum, repo) => sum + weights().get(repo)!, 0);
  const tooltip = props.live ? createTooltipController<Repo>() : undefined;

  const tile = (repo: Repo) => {
    const className = [
      "upstream-tile flex min-h-0 min-w-0 flex-col justify-between overflow-hidden rounded-md border p-2 text-xs transition-[flex-grow,background-color] duration-500 ease-out motion-reduce:transition-none",
      repo.employer
        ? "border-employer bg-employer hover:bg-employer/60"
        : "border-border bg-foreground/6 hover:bg-foreground/14",
    ].join(" ");
    const style = () => ({ flex: `${weight([repo])} 1 0` });
    // The short name and the number where the tile has room (see `.upstream-tile` in
    // styles.css), an info mark where it doesn't; the tooltip holds the rest either way.
    const body = (
      <>
        <span class="tile-label h-full min-w-0">
          <span class="line-clamp-2 shrink-0 font-semibold break-words">
            {repo.name.split("/")[1]}
          </span>
          <span class="truncate text-muted-foreground tabular-nums">
            {formatValue(repo[metric()], metric())}
          </span>
        </span>
        <Icon
          name="info"
          aria-hidden="true"
          class="tile-info m-auto size-4 text-muted-foreground"
        />
      </>
    );
    return (
      <Show
        when={tooltip}
        fallback={
          <div class={className} style={style()}>
            {body}
          </div>
        }
      >
        {(controller) => (
          <TooltipTrigger
            controller={controller() as TooltipController<Repo>}
            payload={repo}
            aria-label={`${repo.name}: ${formatValue(repo[metric()], metric())}`}
            render={(part) => (
              <a
                {...part}
                href={pullsOf(repo.name)}
                target="_blank"
                rel="noopener noreferrer"
              />
            )}
            class={`${className} h-auto items-stretch gap-0 font-normal whitespace-normal focus-visible:outline-2 focus-visible:outline-ring`}
            style={style()}
          >
            {body}
          </TooltipTrigger>
        )}
      </Show>
    );
  };

  // The spiral: the first repo, then the rest nested one quarter turn on.
  const wind = (list: readonly Repo[], depth: number): JSX.Element =>
    list.length === 1 ? (
      tile(list[0]!)
    ) : (
      <div class={turn(depth)} style={{ flex: `${weight(list)} 1 0` }}>
        {tile(list[0]!)}
        {wind(list.slice(1), depth + 1)}
      </div>
    );

  return (
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<Metric>
          aria-label="Size by"
          value={metric()}
          onValueChange={(value) => {
            if (!value) return;
            tooltip?.close();
            setMetric(value);
          }}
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
        <span class="text-xs text-muted-foreground">
          {SCALE_NOTE[metric()]}
        </span>
      </div>
      <div {...platform("plate")} class="@container">
        <div class="flex aspect-[3/4] *:flex-1 @lg:aspect-[16/7]">
          {wind(ORDER, 0)}
        </div>
      </div>
      {/* sr-only on a wrapper: a table ignores the clip and would widen the page. */}
      <div class="sr-only">
        <UpstreamTable list={all} />
      </div>
      <Show when={tooltip}>
        {(controller) => (
          <Tooltip controller={controller()} delay={0} closeDelay={0}>
            <TooltipCard<Repo> side="top">
              {(state) => (
                <Show when={state.payload}>
                  {(repo) => <RepoDetails repo={repo()} />}
                </Show>
              )}
            </TooltipCard>
          </Tooltip>
        )}
      </Show>
    </div>
  );
}

/** A repo's raw numbers and its latest PR. */
function RepoDetails(props: { repo: Repo }) {
  return (
    <>
      <p class="flex flex-wrap items-center gap-1.5 font-semibold">
        {props.repo.name}
        <Show when={props.repo.employer}>
          {(name) => (
            <span class="rounded-sm bg-employer px-1 font-normal">
              {name()}, my day job
            </span>
          )}
        </Show>
      </p>
      <p class="text-muted-foreground tabular-nums">
        {formatValue(props.repo.pulls, "pulls")} merged ·{" "}
        {formatValue(props.repo.commits, "commits")} · +
        {plain.format(props.repo.additions)} −
        {plain.format(props.repo.deletions)}
      </p>
      <p class="text-muted-foreground">Latest: {props.repo.latest.title}</p>
    </>
  );
}

/** The same numbers as a table: the accessible (and crawlable) reading of the map. */
function UpstreamTable(props: { list: readonly Repo[] }) {
  return (
    <table>
      <caption>Merged pull requests by repository</caption>
      <thead>
        <tr>
          <th scope="col">Repository</th>
          <th scope="col">PRs</th>
          <th scope="col">Commits</th>
          <th scope="col">Lines added</th>
          <th scope="col">Lines deleted</th>
        </tr>
      </thead>
      <tbody>
        <For each={props.list}>
          {(repo) => (
            <tr>
              <th scope="row">
                {repo.name}
                {repo.employer ? ` (${repo.employer})` : ""}
              </th>
              <td>{repo.pulls}</td>
              <td>{repo.commits}</td>
              <td>{repo.additions}</td>
              <td>{repo.deletions}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
