import { For } from "solid-js";
import type { Company, Work } from "@/data/works";
import { platform } from "@/game/host";
import { formatDate } from "@/lib/date";
import { Icon } from "../atoms/icon";
import type { Href } from "../atoms/link";
import { Logo } from "../atoms/logo";

/**
 * One card per role. The title is the card's link to the milestones page; it stretches over the
 * whole card, and the company link sits above it, so there are no nested links and no click JS.
 */
export function WorkList(props: {
  works: readonly (readonly [Company, Work])[];
  href: (company: Company) => Href;
}) {
  return (
    <ul class="grid gap-3">
      <For each={props.works}>
        {([company, work]) => (
          <li
            ref={platform({ surface: "concrete" })}
            class="group relative rounded-3xl border border-border bg-card p-4 transition-colors corner-squircle hover:bg-accent has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
          >
            <div class="flex gap-4">
              <Logo sources={work.logo} name={work.company} size="sm" />
              <div class="min-w-0 flex-1 space-y-2">
                <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 class="text-sm font-semibold">
                    <a
                      href={props.href(company)}
                      class="outline-none after:absolute after:inset-0 after:rounded-3xl"
                      style={{ "view-transition-name": `work-${company}` }}
                    >
                      {work.title}
                    </a>
                    <span class="text-muted-foreground"> · </span>
                    <a
                      href={work.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="relative z-10 text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-foreground"
                    >
                      {work.company}
                    </a>
                  </h3>
                  <p class="text-xs text-muted-foreground tabular-nums">
                    {formatDate(work.startDate)} – {formatDate(work.endDate)}
                  </p>
                </div>
                <p class="text-xs leading-relaxed text-muted-foreground">
                  {work.summary}
                </p>
                <p
                  aria-hidden="true"
                  class="flex items-center gap-1 text-xs font-medium text-foreground/80 group-hover:text-foreground"
                >
                  View milestones
                  <Icon
                    name="chevron-right"
                    class="size-3.5 transition-transform group-hover:translate-x-0.5"
                  />
                </p>
              </div>
            </div>
          </li>
        )}
      </For>
    </ul>
  );
}
