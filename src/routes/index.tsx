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
import { Section } from "@/components/molecules/section";
import { StackIcons } from "@/components/molecules/stack-icons";
import { UpstreamExplorer as StaticUpstream } from "@/components/molecules/upstream-explorer";
import { WorkList } from "@/components/molecules/work-list";
import { socials } from "@/data/connect";
import { explorations, projects } from "@/data/projects";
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
// The upstream treemap's first paint, rendered on the server only. The ternary sits at module
// level, where the client build folds it away and drops the import; inside JSX the compiler
// would wrap it in a memo and keep the whole explorer in the entry.
const UPSTREAM_PRERENDER = "upstream-prerender";
const PrerenderedUpstream = import.meta.env.SSR ? StaticUpstream : () => null;
const UpstreamExplorer = lazy(
  () => import("@/components/molecules/upstream-explorer"),
  { export: "UpstreamExplorer" },
);
const Game = lazy(() => import("@/game/overlay"), { export: "GameOverlay" });

export const route = {
  info: { description: site.description },
};

// Home shows the curated top of each list; /open-source has everything.
const HOME_PROJECTS = 6;
const HOME_LAB = 4;
const workEntries = COMPANIES.map(
  (company) => [company, works[company]] as const,
);

/** A home section from `sections`: its heading, one-liner and optional "more" link. */
function HomeSection(props: {
  id: keyof typeof sections;
  more?: { href: string; label: string };
  children: JSX.Element;
}) {
  const section = () =>
    sections[props.id] as { title: string; description?: string };
  return (
    <Section
      id={props.id}
      title={section().title}
      description={section().description}
      more={props.more}
    >
      {props.children}
    </Section>
  );
}

export default function Home() {
  const [search] = useSearchParams<{ game?: string }>();
  const hydrated = createHydrated();
  const openSource = (anchor: string) => `${paths["open-source"]()}#${anchor}`;
  return (
    <main class="@container space-y-12 px-2">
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
      <HomeSection id="work">
        <WorkList
          works={workEntries}
          href={(company) => paths.work(company)()}
        />
      </HomeSection>
      <HomeSection
        id="projects"
        more={{ href: openSource("projects"), label: "All projects" }}
      >
        <ProjectAccordion
          projects={projects.slice(0, HOME_PROJECTS)}
          label={sections.projects.title}
        />
      </HomeSection>
      <HomeSection
        id="lab"
        more={{ href: openSource("lab"), label: "All experiments" }}
      >
        <LabGrid items={explorations.slice(0, HOME_LAB)} />
      </HomeSection>
      <HomeSection
        id="upstream"
        more={{ href: openSource("upstream"), label: "See all contributions" }}
      >
        {/* Prerendered in its default state; the live treemap replaces it near the viewport. */}
        <div id={UPSTREAM_PRERENDER}>
          <NoHydration>
            <PrerenderedUpstream />
          </NoHydration>
        </div>
        <WhenVisible>
          <UpstreamExplorer live replaces={UPSTREAM_PRERENDER} />
        </WhenVisible>
      </HomeSection>
      <section aria-label="GitHub contributions">
        <NoHydration>
          <Contributions />
        </NoHydration>
        <WhenVisible>
          <ContributionsTooltip for="contributions" />
        </WhenVisible>
      </section>
      <HomeSection id="stack">
        <WhenVisible fallback={<StackIcons items={stack} />}>
          <StackGrid items={stack} />
        </WhenVisible>
      </HomeSection>
      <HomeSection id="connect">
        <p class="text-sm text-muted-foreground">
          I’m <strong class="font-medium text-foreground">{site.handle}</strong>{" "}
          everywhere. Get in touch about systems, browser, runtime, or product
          work.
        </p>
        <Connect links={socials} email={site.email} />
      </HomeSection>
      <Show when={hydrated() && search.game === "true"}>
        <Game />
      </Show>
    </main>
  );
}
