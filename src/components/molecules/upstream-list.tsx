import { For } from "solid-js";
import type { UpstreamContribution } from "@/data/projects";
import { platform } from "@/game/host";
import { Badge } from "../atoms/badge";
import { Icon } from "../atoms/icon";

/** Contributions to other people's projects, one compact link row each. */
export function UpstreamList(props: {
  items: readonly UpstreamContribution[];
}) {
  return (
    <ul class="divide-y divide-border rounded-3xl border border-border corner-squircle">
      <For each={props.items}>
        {(item) => (
          <li ref={platform({ surface: "plate" })}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              class="group flex flex-col gap-1 px-4 py-3 transition-colors first:rounded-t-3xl last:rounded-b-3xl hover:bg-accent"
            >
              <span class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-semibold">{item.project}</span>
                <Badge variant="outline">{item.scope}</Badge>
                <Icon
                  name="arrow-up-right"
                  class="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                />
              </span>
              <span class="text-xs leading-relaxed text-muted-foreground">
                {item.detail}
              </span>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
