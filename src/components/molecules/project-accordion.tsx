import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/solid/accordion";
import { For, Show } from "solid-js";
import type { Project } from "@/data/projects";
import { platform } from "@/game/host";
import { formatDate } from "@/lib/date";
import { Badge } from "../atoms/badge";
import { Icon } from "../atoms/icon";

const iconLink =
  "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

/** Shipped projects: a summary row each, opening to the details and its links. Panels stay findable with Find in page. */
export function ProjectAccordion(props: { projects: readonly Project[] }) {
  return (
    <Accordion
      multiple
      hiddenUntilFound
      aria-label="Shipped open source"
      class="divide-y divide-border rounded-3xl border border-border corner-squircle"
    >
      <For each={props.projects}>
        {(project) => (
          <AccordionItem value={project.name} class="group/item">
            <AccordionHeader
              ref={platform({ surface: "wood" })}
              class="flex items-center gap-1 pr-2"
            >
              <AccordionTrigger class="group flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 py-3 text-left">
                <span class="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                  <span class="text-sm font-semibold">{project.name}</span>
                  <Show when={project.badge}>
                    {(badge) => <Badge variant="outline">{badge()}</Badge>}
                  </Show>
                </span>
                <span class="hidden text-xs text-muted-foreground tabular-nums @md:inline">
                  {formatDate(project.startDate)} –{" "}
                  {formatDate(project.endDate)}
                </span>
                <Icon
                  name="chevron-down"
                  class="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-open:rotate-180"
                />
              </AccordionTrigger>
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.name} on GitHub`}
                class={iconLink}
              >
                <Icon name="github" class="size-4" />
              </a>
              <a
                href={project.website}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.name} website`}
                class={iconLink}
              >
                <Icon name="external-link" class="size-4" />
              </a>
            </AccordionHeader>
            <AccordionPanel class="accordion-panel overflow-hidden text-xs leading-relaxed text-muted-foreground">
              <div class="space-y-2 px-4 pb-4">
                <p class="text-foreground">{project.description}</p>
                <p class="tabular-nums @md:hidden">
                  {formatDate(project.startDate)} –{" "}
                  {formatDate(project.endDate)}
                </p>
                <ul class="list-disc space-y-1 pl-4">
                  <For each={project.details}>
                    {(point) => <li>{point}</li>}
                  </For>
                </ul>
              </div>
            </AccordionPanel>
          </AccordionItem>
        )}
      </For>
    </Accordion>
  );
}
