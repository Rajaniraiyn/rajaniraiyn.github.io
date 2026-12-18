import { Meta, Title } from "@solidjs/meta";
import { defineFileRoute } from "@solidjs/router/fs";
import { useParams } from "@solidjs/router";
import { For } from "solid-js";
import { Icon } from "@/components/atoms/icon";
import { Logo } from "@/components/atoms/logo";
import { PillLink } from "@/components/atoms/pill-link";
import { Milestones } from "@/components/molecules/milestones";
import { COMPANIES, type Company, works } from "@/data/works";
import { platform } from "@/game/host";
import { formatDate } from "@/lib/date";
import { paths } from "@/router";
import { jsonLd, person, site } from "@/site";

export const route = defineFileRoute("/work/:company", {
  matchFilters: { company: COMPANIES },
  info: { title: "Work" },
});

/** "Mar 2026 to Present": spelled out, as an en dash reads as minus to some screen readers. */
const span = (start: string, end: string) =>
  `${formatDate(start)} to ${formatDate(end)}`;

export default function WorkPage() {
  const params = useParams<{ company: Company }>();
  const work = () => works[params.company];
  const title = () => `${work().company} milestones · ${site.name}`;
  const description = () =>
    `${work().title} at ${work().company}. ${work().summary}`;

  return (
    <main class="@container space-y-8 px-2">
      <Title>{title()}</Title>
      <Meta name="description" content={description()} />
      <Meta property="og:title" content={`${work().company} milestones`} />
      <Meta property="og:description" content={description()} />
      <Meta name="twitter:title" content={`${work().company} milestones`} />
      <Meta name="twitter:description" content={description()} />
      <script
        type="application/ld+json"
        innerHTML={jsonLd({
          "@type": "ProfilePage",
          url: new URL(paths.work(params.company)(), site.url).href,
          name: `${work().company} milestones`,
          mainEntity: {
            ...person,
            hasOccupation: {
              "@type": "Occupation",
              name: work().title,
              description: work().summary,
            },
          },
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: site.url.href,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: work().company,
              },
            ],
          },
        })}
      />
      <div class="px-2">
        <PillLink href={paths()} icon="arrow-left">
          All work &amp; projects
        </PillLink>
      </div>

      <header class="space-y-4 px-2">
        <div class="flex items-center gap-4">
          <span style={{ "view-transition-name": `work-${params.company}` }}>
            <Logo
              sources={work().logo}
              name={work().company}
              size="lg"
              priority
            />
          </span>
          <div class="min-w-0 space-y-1">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2
                ref={platform({ surface: "wood" })}
                class="font-pixel text-2xl font-bold uppercase"
              >
                {work().company}
              </h2>
              <a
                href={work().companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-0.5 text-xs text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
              >
                Visit
                <Icon name="arrow-up-right" class="size-3" />
              </a>
            </div>
            <p class="text-sm font-medium">{work().title}</p>
            <p class="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon name="calendar" class="size-3.5" />
              {span(work().startDate, work().endDate)}
            </p>
          </div>
        </div>
        <p class="text-sm leading-relaxed text-muted-foreground">
          {work().summary}
        </p>
      </header>

      <dl class="grid grid-cols-2 gap-3 px-2 @xl:grid-cols-4">
        <For each={work().highlights}>
          {(stat) => (
            <div
              ref={platform({ surface: "plate" })}
              class="flex flex-col-reverse gap-1 rounded-2xl border border-border bg-card p-3 corner-squircle"
            >
              <dt class="text-xs text-muted-foreground">{stat.label}</dt>
              <dd class="font-pixel text-xl font-bold tabular-nums">
                {stat.value}
              </dd>
            </div>
          )}
        </For>
      </dl>

      <section aria-labelledby="milestones" class="space-y-4 px-2">
        <h2
          id="milestones"
          ref={platform({ surface: "wood" })}
          class="w-fit font-pixel text-2xl font-bold uppercase"
        >
          Milestones
        </h2>
        <Milestones entries={work().timeline} />
      </section>
    </main>
  );
}
