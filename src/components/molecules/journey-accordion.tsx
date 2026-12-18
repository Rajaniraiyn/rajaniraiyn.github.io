import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/solid/accordion";
import { For } from "solid-js";
import type { JourneyStep } from "@/data/profile";
import { Icon } from "../atoms/icon";
import { Link } from "../atoms/link";

export function JourneyAccordion(props: { items: readonly JourneyStep[] }) {
  return (
    <Accordion
      multiple
      hiddenUntilFound
      aria-label="Career journey"
      defaultValue={[props.items[0]?.id ?? ""]}
      class="flex flex-col divide-y divide-border border-y border-border"
    >
      <For each={props.items}>
        {(item) => (
          <AccordionItem value={item.id}>
            <AccordionHeader class="m-0">
              <AccordionTrigger class="group box-border flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-0 py-3.5 text-left text-sm transition-colors hover:text-foreground">
                <span class="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span class="font-medium text-foreground">{item.role}</span>
                  <span class="text-muted-foreground">{item.company}</span>
                </span>
                <span class="flex shrink-0 items-center gap-2.5 text-xs text-muted-foreground tabular-nums">
                  <span>{item.period}</span>
                  <Icon
                    name="chevron-down"
                    class="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-open:rotate-180"
                  />
                </span>
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel class="pb-4 text-sm text-muted-foreground">
              <div class="flex flex-col gap-3">
                <p class="m-0 text-foreground">{item.summary}</p>
                <ul class="m-0 flex list-disc flex-col gap-1.5 pl-4">
                  <For each={item.highlights}>
                    {(point) => <li>{point}</li>}
                  </For>
                </ul>
                <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  <For each={item.links}>
                    {(link) => (
                      <Link href={link.href} rel="noopener noreferrer">
                        {link.label}
                      </Link>
                    )}
                  </For>
                </div>
              </div>
            </AccordionPanel>
          </AccordionItem>
        )}
      </For>
    </Accordion>
  );
}
