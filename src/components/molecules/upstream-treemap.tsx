import { type TooltipController, TooltipTrigger } from "@ui-sdk/solid/tooltip";
import { For, Show } from "solid-js";
import type { Pull } from "@/data/upstream";
import { platform } from "@/game/platform";
import {
  formatValue,
  type Metric,
  type Region,
  type Size,
  type Tile,
} from "@/lib/treemap";

/** A laid-out view of the map: tiles, plus labelled regions (the employer column). */
export type TreemapView = { size: Size; tiles: Tile[]; regions: Region[] };

const percent = (value: number, total: number) => `${(value / total) * 100}%`;
const place = (box: Omit<Region, "label">, size: Size) => ({
  left: percent(box.x, size.width),
  top: percent(box.y, size.height),
  width: percent(box.width, size.width),
  height: percent(box.height, size.height),
});

/**
 * One layout drawn in HTML, positioned in percentages so it scales with its container. Tiles keep
 * their element across metric changes (keyed by repo or PR), so a CSS transition moves them.
 * Live, a repo tile is a button that zooms in and a PR tile a link, both ui-sdk tooltip triggers,
 * with one tab stop for the whole map (arrow keys move, Escape zooms out). Static, tiles are inert.
 */
export function TreemapTiles(props: {
  view: TreemapView;
  metric: Metric;
  tooltip?: TooltipController<Tile> | undefined;
  onZoom?: ((key: string) => void) | undefined;
  onBack?: (() => void) | undefined;
  class: string;
}) {
  const size = () => props.view.size;
  const keys = () => props.view.tiles.map((tile) => tile.key);
  const tile = (key: string) =>
    props.view.tiles.find((entry) => entry.key === key);
  return (
    <div
      class={["relative", props.class]}
      onKeyDown={(event) => {
        if (event.key === "Escape" && props.onBack) {
          event.preventDefault();
          props.onBack();
        } else rove(event);
      }}
      onFocusIn={claimTabStop}
    >
      <For each={props.view.regions}>
        {(region) => (
          <div
            class="pointer-events-none absolute -m-1 rounded-lg bg-employer/40"
            style={place(region, size())}
          >
            <span class="absolute -top-0.5 right-1.5 -translate-y-full text-[0.625rem] text-muted-foreground">
              {region.label}
            </span>
          </div>
        )}
      </For>
      <For each={keys()}>
        {(key, index) => (
          <Show when={tile(key)}>
            {(current) => {
              const className = () =>
                [
                  "absolute flex flex-col items-start justify-start overflow-hidden rounded-md border p-1.5 text-left transition-[left,top,width,height,background-color] duration-500 ease-out motion-reduce:transition-none focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-ring",
                  current().employer
                    ? "border-employer bg-employer hover:bg-employer/60"
                    : "border-border bg-foreground/8 hover:bg-foreground/16",
                ].join(" ");
              const label = (
                <TileLabel tile={current()} metric={props.metric} />
              );
              return (
                <Show
                  when={props.tooltip}
                  fallback={
                    <div class={className()} style={place(current(), size())}>
                      {label}
                    </div>
                  }
                >
                  {(tooltip) => (
                    <TooltipTrigger
                      controller={tooltip()}
                      payload={current()}
                      data-tile={key}
                      tabindex={index() === 0 ? 0 : -1}
                      aria-label={
                        current().pull
                          ? `${current().pull!.repo}: ${current().label}`
                          : `${current().label}, ${formatValue(current().value, props.metric)}. Zoom in`
                      }
                      render={(part) =>
                        current().pull ? (
                          <a
                            {...part}
                            href={current().pull!.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          />
                        ) : (
                          <button
                            {...part}
                            type="button"
                            onClick={() => props.onZoom?.(key)}
                          />
                        )
                      }
                      class={`${className()} h-auto cursor-pointer gap-0 font-normal whitespace-normal`}
                      style={place(current(), size())}
                    >
                      {label}
                    </TooltipTrigger>
                  )}
                </Show>
              );
            }}
          </Show>
        )}
      </For>
    </div>
  );
}

/** The tile's name and raw value, shown only as far as the tile has room (container units). */
function TileLabel(props: { tile: Tile; metric: Metric }) {
  return (
    <span class="pointer-events-none flex min-h-0 min-w-0 flex-col text-[0.625rem] leading-tight">
      <span class={["font-semibold break-words", "line-clamp-2"]}>
        {props.tile.label}
      </span>
      {/* "1 PR" on every PR tile says nothing. */}
      <Show when={!props.tile.pull || props.metric !== "pulls"}>
        <span class="truncate text-muted-foreground tabular-nums">
          {formatValue(props.tile.value, props.metric)}
        </span>
      </Show>
    </span>
  );
}

// One tab stop for the whole map: the tile focused last keeps it; arrows, Home and End move it.
function claimTabStop(event: FocusEvent) {
  const target = event.target as HTMLElement;
  if (!target.hasAttribute("data-tile")) return;
  const root = event.currentTarget as HTMLElement;
  for (const tile of root.querySelectorAll<HTMLElement>("[data-tile]"))
    tile.tabIndex = tile === target ? 0 : -1;
}

function rove(event: KeyboardEvent) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
    event.key
  ];
  if (!step && event.key !== "Home" && event.key !== "End") return;
  const root = event.currentTarget as HTMLElement;
  const tiles = [...root.querySelectorAll<HTMLElement>("[data-tile]")];
  const current = tiles.indexOf(document.activeElement as HTMLElement);
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? tiles.length - 1
        : Math.min(Math.max(current + step!, 0), tiles.length - 1);
  event.preventDefault();
  tiles[next]?.focus();
}

/** Wide from the `@2xl` container size up, tall below: two layouts, one shown by CSS. */
export function TreemapFrame(props: {
  wide: TreemapView;
  tall: TreemapView;
  metric: Metric;
  tooltip?: TooltipController<Tile> | undefined;
  onZoom?: ((key: string) => void) | undefined;
  onBack?: (() => void) | undefined;
}) {
  return (
    <div {...platform("plate")} class="@container pt-4">
      <TreemapTiles
        view={props.tall}
        metric={props.metric}
        tooltip={props.tooltip}
        onZoom={props.onZoom}
        onBack={props.onBack}
        class="aspect-[390/520] @2xl:hidden"
      />
      <TreemapTiles
        view={props.wide}
        metric={props.metric}
        tooltip={props.tooltip}
        onZoom={props.onZoom}
        onBack={props.onBack}
        class="hidden aspect-[960/420] @2xl:block"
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
