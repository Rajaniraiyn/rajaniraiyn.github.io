import { useSearchParams } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { lazy, Show } from "solid-js";
import { WhenVisible } from "@/components/atoms/when-visible";
import { About } from "@/components/molecules/about";
import { Connect } from "@/components/molecules/connect";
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
import { paths } from "@/router";
import { createHydrated } from "@/lib/hydrated";
import { jsonLd, person, site } from "@/site";

const Contributions = lazy(
  () => import("@/components/molecules/contributions"),
  { export: "Contributions" },
);
// One tooltip for the whole grid, but its popup layer is most of the page's JS: the
// prerendered grid is static, and the tooltip version takes over as it scrolls near.
const StackGrid = lazy(() => import("@/components/molecules/stack-grid"), {
  export: "StackGrid",
});
const Game = lazy(() => import("@/game/overlay"), { export: "GameOverlay" });

export const route = {
  info: { description: site.description },
};

const workEntries = COMPANIES.map(
  (company) => [company, works[company]] as const,
);

const describe = (section: (typeof sections)[keyof typeof sections]) =>
  "description" in section ? section.description : undefined;

function Section(props: { id: keyof typeof sections; children: JSX.Element }) {
  const section = () => sections[props.id];
  return (
    <section aria-labelledby={props.id} class="space-y-4">
      <SectionHeading
        id={props.id}
        title={section().title}
        description={describe(section())}
      />
      {props.children}
    </section>
  );
}

export default function Home() {
  const [search] = useSearchParams<{ game?: string }>();
  const hydrated = createHydrated();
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
      <Section id="work">
        <WorkList
          works={workEntries}
          href={(company) => paths.work(company)()}
        />
      </Section>
      <Section id="projects">
        <ProjectAccordion projects={projects} />
      </Section>
      <Section id="lab">
        <LabGrid items={explorations} />
      </Section>
      <Section id="upstream">
        <UpstreamList items={upstreamContributions} />
      </Section>
      <section aria-label="GitHub contributions" class="px-2">
        <WhenVisible height="9.5rem">
          <Contributions />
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
          I’m{" "}
          <strong class="font-semibold text-foreground">{site.handle}</strong>{" "}
          everywhere. Get in touch about systems, browser, runtime, or product
          work.
        </p>
        <Connect links={socials} email={site.email} />
      </section>
      <Show when={hydrated() && search.game === "true"}>
        <Game />
      </Show>
    </main>
  );
}
