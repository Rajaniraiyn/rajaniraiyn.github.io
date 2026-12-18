import { For, Show } from "solid-js";
import type { Pull } from "@/data/upstream";
import { platform } from "@/game/platform";
import { type TooltipController, TooltipTrigger } from "@ui-sdk/solid/tooltip";
import { formatValue, type Layout, type Metric } from "@/lib/treemap";

const percent = (value: number, total: number) => `${(value / total) * 100}%`;
const place = (
  box: { x: number; y: number; width: number; height: number },
  size: { width: number; height: number },
) => ({
  left: percent(box.x, size.width),
  top: percent(box.y, size.height),
  width: percent(box.width, size.width),
  height: percent(box.height, size.height),
});

/**
 * One treemap layout drawn in HTML: a rect per repo (labelled when it fits) and a rect per PR,
 * positioned in percentages so the box scales with its container. Repos and PRs are keyed by
 * identity, so when the metric changes the same elements move and resize (a CSS transition);
 * PRs missing from the layout (an excluded repo) collapse out of sight. With a tooltip
 * controller each PR is a link and a tooltip trigger, with one tab stop for the whole map (arrow
 * keys move between PRs); without one it is a plain, inert rect for the prerendered page.
 */
export function TreemapBoxes(props: {
  layout: Layout;
  pulls: readonly Pull[];
  metric: Metric;
  tooltip?: TooltipController<Pull> | undefined;
  class: string;
}) {
  const size = () => props.layout.size;
  const repos = () => [...new Set(props.pulls.map((pull) => pull.repo))];
  // Labels need room: about 110×30 px of the virtual box, which is never drawn much smaller.
  const fits = (box: { width: number; height: number }) =>
    box.width >= 110 && box.height >= 30;
  const hidden = {
    left: "0",
    top: "0",
    width: "0",
    height: "0",
    visibility: "hidden",
  };
  return (
    <div
      class={["relative", props.class]}
      onKeyDown={rove}
      onFocusIn={claimTabStop}
    >
      <For each={repos()}>
        {(name) => {
          const box = () =>
            props.layout.repos.find((repo) => repo.repo === name);
          return (
            <Show when={box()}>
              {(repo) => (
                <div
                  class={[
                    "pointer-events-none absolute rounded-md border transition-[left,top,width,height] duration-500 ease-out motion-reduce:transition-none",
                    repo().employer ? "border-employer" : "border-border",
                  ]}
                  style={place(repo(), size())}
                >
                  <Show when={fits(repo())}>
                    <span class="absolute top-1 left-1.5 z-10 flex max-w-[calc(100%-0.75rem)] items-center gap-1.5 rounded-sm bg-background/80 px-1 text-[0.625rem] leading-4 backdrop-blur-sm">
                      <span class="truncate font-semibold">{repo().repo}</span>
                      <Show when={repo().employer}>
                        {(employer) => (
                          <span class="shrink-0 rounded-sm bg-employer px-1">
                            {employer()}
                          </span>
                        )}
                      </Show>
                      <span class="shrink-0 text-muted-foreground tabular-nums">
                        {formatValue(repo().value, props.metric)}
                      </span>
                    </span>
                  </Show>
                </div>
              )}
            </Show>
          );
        }}
      </For>
      <For each={props.pulls}>
        {(pull, index) => {
          const style = () => {
            const box = props.layout.pulls.get(pull);
            return box ? place(box, size()) : hidden;
          };
          const className = [
            "absolute overflow-hidden rounded-[3px] transition-[left,top,width,height,background-color] duration-500 ease-out motion-reduce:transition-none focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-ring",
            pull.employer
              ? "bg-employer hover:bg-employer/60"
              : "bg-foreground/10 hover:bg-foreground/25",
          ].join(" ");
          return (
            <Show
              when={props.tooltip}
              fallback={<span class={className} style={style()} />}
            >
              {(tooltip) => (
                <TooltipTrigger
                  controller={tooltip()}
                  payload={pull}
                  data-leaf=""
                  aria-label={`${pull.repo}: ${pull.title}`}
                  tabindex={index() === 0 ? 0 : -1}
                  render={(part) => (
                    <a
                      {...part}
                      href={pull.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  )}
                  class={`${className} h-auto border-0 p-0`}
                  style={style()}
                />
              )}
            </Show>
          );
        }}
      </For>
    </div>
  );
}

// One tab stop for the whole map: the PR focused last keeps it, arrows and Home/End move it.
function claimTabStop(event: FocusEvent) {
  const target = event.target as HTMLElement;
  if (!target.hasAttribute("data-leaf")) return;
  const root = event.currentTarget as HTMLElement;
  for (const leaf of root.querySelectorAll<HTMLElement>("[data-leaf]"))
    leaf.tabIndex = leaf === target ? 0 : -1;
}

function rove(event: KeyboardEvent) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
    event.key
  ];
  if (!step && event.key !== "Home" && event.key !== "End") return;
  const root = event.currentTarget as HTMLElement;
  const leaves = [...root.querySelectorAll<HTMLElement>("[data-leaf]")].filter(
    (leaf) => leaf.style.visibility !== "hidden",
  );
  const current = leaves.indexOf(document.activeElement as HTMLElement);
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? leaves.length - 1
        : Math.min(Math.max(current + step!, 0), leaves.length - 1);
  event.preventDefault();
  leaves[next]?.focus();
}

/** Wide box from the `@2xl` container size up (layouts from TALL and WIDE in lib/treemap), tall below it. */
export function TreemapFrame(props: {
  wide: Layout;
  tall: Layout;
  pulls: readonly Pull[];
  metric: Metric;
  tooltip?: TooltipController<Pull> | undefined;
}) {
  return (
    <div {...platform("plate")} class="@container">
      <TreemapBoxes
        layout={props.tall}
        pulls={props.pulls}
        metric={props.metric}
        tooltip={props.tooltip}
        class="aspect-[390/560] @2xl:hidden"
      />
      <TreemapBoxes
        layout={props.wide}
        pulls={props.pulls}
        metric={props.metric}
        tooltip={props.tooltip}
        class="hidden aspect-[960/540] @2xl:block"
      />
    </div>
  );
}

/** The same data as a table, per repo: the accessible (and crawlable) reading of the treemap. */
export function UpstreamTable(props: {
  pulls: readonly Pull[];
  class?: string;
}) {
  const rows = () =>
    [...Map.groupBy(props.pulls, (pull) => pull.repo)]
      .map(([repo, items]) => ({
        repo,
        employer: items[0]!.employer,
        pulls: items.length,
        commits: items.reduce((sum, pull) => sum + pull.commits, 0),
        additions: items.reduce((sum, pull) => sum + pull.additions, 0),
        deletions: items.reduce((sum, pull) => sum + pull.deletions, 0),
      }))
      .sort((a, b) => b.pulls - a.pulls);
  return (
    <table class={["w-full text-left text-xs tabular-nums", props.class]}>
      <caption class="sr-only">Merged pull requests by repository</caption>
      <thead class="text-muted-foreground">
        <tr class="border-b border-border">
          <th scope="col" class="py-2 pr-2 font-medium">
            Repository
          </th>
          <th scope="col" class="px-2 py-2 text-right font-medium">
            PRs
          </th>
          <th scope="col" class="px-2 py-2 text-right font-medium">
            Commits
          </th>
          <th scope="col" class="px-2 py-2 text-right font-medium">
            Added
          </th>
          <th scope="col" class="py-2 pl-2 text-right font-medium">
            Deleted
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-border">
        <For each={rows()}>
          {(row) => (
            <tr>
              <th scope="row" class="py-2 pr-2 font-semibold">
                <a
                  href={`https://github.com/${row.repo}/pulls?q=${encodeURIComponent("is:pr author:Rajaniraiyn is:merged")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="hover:underline"
                >
                  {row.repo}
                </a>
                <Show when={row.employer}>
                  {(employer) => (
                    <span class="ml-1.5 rounded-sm bg-employer px-1 font-normal">
                      {employer()}
                    </span>
                  )}
                </Show>
              </th>
              <td class="px-2 py-2 text-right">{row.pulls}</td>
              <td class="px-2 py-2 text-right">{row.commits}</td>
              <td class="px-2 py-2 text-right">+{row.additions}</td>
              <td class="py-2 pl-2 text-right">−{row.deletions}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
