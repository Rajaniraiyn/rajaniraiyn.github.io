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
  "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

const period = (project: Project) =>
  project.startDate.slice(0, 7) === project.endDate.slice(0, 7)
    ? formatDate(project.startDate)
    : `${formatDate(project.startDate)} – ${formatDate(project.endDate)}`;

/** Shipped projects as cards that open to their details. Panels stay findable with Find in page. */
export function ProjectAccordion(props: {
  projects: readonly Project[];
  label: string;
}) {
  return (
    <Accordion
      hiddenUntilFound
      aria-label={props.label}
      class="flex w-full max-w-none flex-col gap-3"
    >
      <For each={props.projects}>
        {(project) => (
          <AccordionItem
            value={project.name}
            {...platform("wood")}
            class="w-full rounded-2xl border border-border bg-card px-3 py-2 corner-squircle"
          >
            <AccordionHeader class="flex items-center gap-1">
              <AccordionTrigger class="group flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 text-left">
                <span class="min-w-0 pr-2">
                  <span class="flex flex-wrap items-center gap-2">
                    <span class="text-base font-semibold">{project.name}</span>
                    <Show when={project.badge}>
                      {(badge) => <Badge>{badge()}</Badge>}
                    </Show>
                  </span>
                  <span class="mt-0.5 block text-xs text-muted-foreground tabular-nums">
                    {period(project)}
                  </span>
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
            <AccordionPanel class="h-(--accordion-panel-height) overflow-hidden text-xs leading-relaxed text-muted-foreground transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
              <div class="space-y-2 pt-2 pb-1">
                <p class="text-sm text-foreground/90">{project.description}</p>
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
