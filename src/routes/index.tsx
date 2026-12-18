import { useSearchParams } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { NoHydration } from "@solidjs/web";
import { lazy, Show } from "solid-js";
import { WhenVisible } from "@/components/atoms/when-visible";
import { About } from "@/components/molecules/about";
import { Connect } from "@/components/molecules/connect";
import { Contributions } from "@/components/molecules/contributions";
import { LabGrid } from "@/components/molecules/lab-grid";
import { ProjectAccordion } from "@/components/molecules/project-accordion";
import { SectionHeading } from "@/components/molecules/section-heading";
import { StackIcons } from "@/components/molecules/stack-icons";
import { UpstreamList } from "@/components/molecules/upstream-list";
import { WorkList } from "@/components/molecules/work-list";
import { socials } from "@/data/connect";
import { explorations, projects, upstreamContributions } from "@/data/projects";
import { sections } from "@/data/sections";
import { stack } from "@/data/stack";
import { COMPANIES, works } from "@/data/works";
import { createHydrated } from "@/lib/hydrated";
import { paths } from "@/router";
import { jsonLd, person, site } from "@/site";

// Interactive layers over prerendered content, each loaded as it scrolls near: one shared tooltip
// for the stack grid and one for the calendar. The popup code is most of the page's JS otherwise.
const StackGrid = lazy(() => import("@/components/molecules/stack-grid"), {
  export: "StackGrid",
});
const ContributionsTooltip = lazy(
  () => import("@/components/molecules/contributions-tooltip"),
  {
    export: "ContributionsTooltip",
  },
);
const Game = lazy(() => import("@/game/overlay"), { export: "GameOverlay" });

export const route = {
  info: { description: site.description },
};

// Home shows the curated top of each list; /open-source has everything.
const HOME_PROJECTS = 5;
const HOME_LAB = 4;
const workEntries = COMPANIES.map(
  (company) => [company, works[company]] as const,
);

function Section(props: {
  id: keyof typeof sections;
  more?: { href: string; label: string };
  children: JSX.Element;
}) {
  const section = () => sections[props.id];
  return (
    <section aria-labelledby={props.id} class="space-y-4">
      <SectionHeading
        id={props.id}
        title={section().title}
        description={
          "description" in section()
            ? (section() as { description: string }).description
            : undefined
        }
        more={props.more}
      />
      <div class="@md:px-5">{props.children}</div>
    </section>
  );
}

export default function Home() {
  const [search] = useSearchParams<{ game?: string }>();
  const hydrated = createHydrated();
  const openSource = (anchor: string) => `${paths["open-source"]()}#${anchor}`;
  return (
    <main class="@container space-y-10 px-2">
      <script
        type="application/ld+json"
        innerHTML={jsonLd({
          "@type": "ProfilePage",
          url: site.url.href,
          name: site.title,
          mainEntity: person,
        })}
      />
      <About />
      <Section id="work">
        <WorkList
          works={workEntries}
          href={(company) => paths.work(company)()}
        />
      </Section>
      <Section
        id="projects"
        more={{ href: openSource("projects"), label: "All projects" }}
      >
        <ProjectAccordion
          projects={projects.slice(0, HOME_PROJECTS)}
          label={sections.projects.title}
        />
      </Section>
      <Section
        id="lab"
        more={{ href: openSource("lab"), label: "All experiments" }}
      >
        <LabGrid items={explorations.slice(0, HOME_LAB)} />
      </Section>
      <Section
        id="upstream"
        more={{ href: openSource("upstream"), label: "All contributions" }}
      >
        <UpstreamList items={upstreamContributions} />
      </Section>
      <section aria-label="GitHub contributions" class="px-2 @md:px-7">
        <NoHydration>
          <Contributions />
        </NoHydration>
        <WhenVisible>
          <ContributionsTooltip for="contributions" />
        </WhenVisible>
      </section>
      <Section id="stack">
        <WhenVisible fallback={<StackIcons items={stack} />}>
          <StackGrid items={stack} />
        </WhenVisible>
      </Section>
      <section aria-labelledby="connect" class="space-y-4">
        <SectionHeading id="connect" title={sections.connect.title} />
        <p class="px-2 text-sm text-muted-foreground">
          I’m <strong class="font-medium text-foreground">{site.handle}</strong>{" "}
          everywhere. Get in touch about systems, browser, runtime, or product
          work.
        </p>
        <div class="@md:px-5">
          <Connect links={socials} email={site.email} />
        </div>
      </section>
      <Show when={hydrated() && search.game === "true"}>
        <Game />
      </Show>
    </main>
  );
}
