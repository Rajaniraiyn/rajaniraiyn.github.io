import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/solid/accordion";
import { For, Show } from "solid-js";
import type { Project } from "@/data/projects";
import { platform } from "@/game/platform";
import { formatDate } from "@/lib/date";
import { Badge } from "../atoms/badge";
import { Icon } from "../atoms/icon";

const iconLink =
  "-my-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

const period = (project: Project) =>
  project.startDate.slice(0, 7) === project.endDate.slice(0, 7)
    ? formatDate(project.startDate)
    : `${formatDate(project.startDate)} – ${formatDate(project.endDate)}`;

/**
 * Shipped projects as an even grid of equal-height cards: name, stack, dates and the one-line
 * description. Opening a card spans it across the grid and reveals the details; dense flow keeps
 * the other cards packed around it. Panels stay findable with Find in page.
 */
export function ProjectAccordion(props: {
  projects: readonly Project[];
  label: string;
}) {
  return (
    <Accordion
      hiddenUntilFound
      aria-label={props.label}
      class="grid w-full max-w-none grid-flow-row-dense gap-3 @xl:grid-cols-2"
    >
      <For each={props.projects}>
        {(project) => (
          <AccordionItem
            value={project.name}
            {...platform("wood")}
            class="flex flex-col gap-2 surface p-4 data-open:col-span-full"
          >
            <AccordionHeader class="flex items-start gap-1">
              <AccordionTrigger class="group flex min-w-0 flex-1 cursor-pointer items-start justify-between gap-3 text-left">
                <span class="min-w-0 space-y-1">
                  <span class="block text-sm font-semibold">
                    {project.name}
                  </span>
                  <span class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground tabular-nums">
                    <Show when={project.badge}>
                      {(badge) => <Badge>{badge()}</Badge>}
                    </Show>
                    {period(project)}
                  </span>
                </span>
                <Icon
                  name="chevron-down"
                  class="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-open:rotate-180"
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
            <p class="text-xs leading-relaxed text-pretty text-muted-foreground">
              {project.description}
            </p>
            <AccordionPanel class="h-(--accordion-panel-height) overflow-hidden text-xs leading-relaxed text-muted-foreground transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
              <ul class="list-disc space-y-1 pt-1 pl-4">
                <For each={project.details}>{(point) => <li>{point}</li>}</For>
              </ul>
            </AccordionPanel>
          </AccordionItem>
        )}
      </For>
    </Accordion>
  );
}
