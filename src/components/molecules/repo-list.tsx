import { For, Show } from "solid-js";
import type { Repo } from "@/data/open-source";
import { platform } from "@/game/platform";
import { Badge } from "../atoms/badge";
import { Icon } from "../atoms/icon";

/** Lower-priority repos as compact rows: name, language, stars, last push, and the description. */
export function RepoList(props: { repos: readonly Repo[] }) {
  return (
    <ul class="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card corner-squircle">
      <For each={props.repos}>
        {(repo) => (
          <li {...platform("wood")}>
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              class="group grid gap-0.5 px-3.5 py-2.5 transition-colors hover:bg-accent"
            >
              <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span class="text-sm font-semibold group-hover:underline">
                  {repo.name}
                </span>
                <Show when={repo.archived}>
                  <Badge variant="outline">Archived</Badge>
                </Show>
                <span class="ml-auto flex items-center gap-3 text-[11px] text-muted-foreground tabular-nums">
                  <Show when={repo.language}>
                    {(language) => <span>{language()}</span>}
                  </Show>
                  <Show when={repo.stars > 0}>
                    <span class="inline-flex items-center gap-0.5">
                      <Icon name="star" class="size-3" />
                      {repo.stars}
                    </span>
                  </Show>
                  <span>{repo.updated.slice(0, 4)}</span>
                </span>
              </span>
              <span class="text-xs leading-relaxed text-muted-foreground">
                {repo.description}
              </span>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
