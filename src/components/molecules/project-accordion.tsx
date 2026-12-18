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
  "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

const period = (project: Project) =>
  project.startDate.slice(0, 7) === project.endDate.slice(0, 7)
    ? formatDate(project.startDate)
    : `${formatDate(project.startDate)} – ${formatDate(project.endDate)}`;

/**
 * Shipped projects as compact rows that open to their description and details, so the section
 * shows many projects at a glance. Panels stay findable with Find in page.
 */
export function ProjectAccordion(props: {
  projects: readonly Project[];
  label: string;
}) {
  return (
    <Accordion
      hiddenUntilFound
      aria-label={props.label}
      class="grid w-full max-w-none gap-2"
    >
      <For each={props.projects}>
        {(project) => (
          <AccordionItem
            value={project.name}
            {...platform("wood")}
            class="surface px-4 py-2"
          >
            <AccordionHeader class="flex items-center gap-1">
              <AccordionTrigger class="group flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                <span class="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span class="text-sm font-semibold">{project.name}</span>
                  <Show when={project.badge}>
                    {(badge) => <Badge>{badge()}</Badge>}
                  </Show>
                  <span class="text-xs text-muted-foreground tabular-nums @lg:ml-auto">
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
                <p class="text-sm text-pretty text-foreground/90">
                  {project.description}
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
