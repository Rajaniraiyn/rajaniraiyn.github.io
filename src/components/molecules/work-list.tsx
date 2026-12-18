import { For } from "solid-js";
import type { Company, Work } from "@/data/works";
import { platform } from "@/game/platform";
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
    <ul class="flex flex-col gap-4 @md:px-5">
      <For each={props.works}>
        {([company, work]) => (
          <li
            {...platform("concrete")}
            class="group relative flex gap-3 rounded-3xl border border-border bg-card p-3.5 transition-colors corner-squircle hover:border-foreground/30 hover:bg-accent has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
          >
            <span style={{ "view-transition-name": `work-${company}` }}>
              <Logo sources={work.logo} name={work.company} size="sm" />
            </span>
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h3 class="flex flex-wrap items-baseline gap-x-1.5 text-base leading-snug font-semibold">
                  <a
                    href={props.href(company)}
                    class="whitespace-nowrap outline-none after:absolute after:inset-0 after:rounded-3xl"
                  >
                    {work.title}
                  </a>
                  <span
                    aria-hidden="true"
                    class="font-normal text-muted-foreground"
                  >
                    ·
                  </span>
                  <a
                    href={work.companyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="relative z-10 whitespace-nowrap text-foreground/90 hover:underline"
                  >
                    {work.company}
                  </a>
                </h3>
                <span class="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                  <time datetime={work.startDate}>
                    {formatDate(work.startDate)}
                  </time>{" "}
                  –{" "}
                  <time datetime={work.endDate}>
                    {formatDate(work.endDate)}
                  </time>
                </span>
              </div>
              <p class="text-xs leading-relaxed text-muted-foreground">
                {work.summary}
              </p>
              <span
                aria-hidden="true"
                class="inline-flex items-center gap-0.5 pt-0.5 text-[11px] font-medium text-foreground/80 group-hover:text-foreground"
              >
                View milestones
                <Icon
                  name="chevron-right"
                  class="size-3.5 transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </div>
          </li>
        )}
      </For>
    </ul>
  );
}
