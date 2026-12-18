import { PillLink } from "@/components/atoms/pill-link";
import { LabGrid } from "@/components/molecules/lab-grid";
import { ProjectAccordion } from "@/components/molecules/project-accordion";
import { RepoList } from "@/components/molecules/repo-list";
import { Section, SubSection } from "@/components/molecules/section";
import { UpstreamIndex } from "@/components/molecules/upstream-index";
import { UpstreamList } from "@/components/molecules/upstream-list";
import {
  moreExperiments,
  moreProjects,
  upstreamMerged,
  upstreamRepos,
  upstreamSingles,
} from "@/data/open-source";
import { explorations, projects, upstreamContributions } from "@/data/projects";
import { sections } from "@/data/sections";
import { paths } from "@/router";

export const route = {
  info: {
    title: "Open source",
    description:
      "Every public project, experiment and upstream contribution by Raj (Rajaniraiyn Rajagiri), from shipped libraries and CLIs to merged PRs in other people’s projects.",
  },
};

/** The full lists behind the home page's curated sections, one anchor each: #projects, #lab, #upstream. */
export default function OpenSource() {
  return (
    <main class="@container space-y-12 px-2">
      <div class="space-y-4">
        <PillLink href={paths()} icon="arrow-left">
          Home
        </PillLink>
        <div class="space-y-1">
          <h1 class="font-pixel text-3xl font-bold uppercase">Open source</h1>
          <p class="text-sm text-muted-foreground">
            Everything I’ve made public. What I ship, what I try, and what I’ve
            fixed in other people’s code.
          </p>
        </div>
      </div>

      <Section id="projects" {...sections.projects}>
        <div class="space-y-6">
          <ProjectAccordion
            projects={projects}
            label={sections.projects.title}
          />
          <SubSection title={<>More projects and the archive</>}>
            <RepoList repos={moreProjects} />
          </SubSection>
        </div>
      </Section>

      <Section id="lab" {...sections.lab}>
        <div class="space-y-6">
          <LabGrid items={explorations} />
          <SubSection title={<>More experiments</>}>
            <RepoList repos={moreExperiments} />
          </SubSection>
        </div>
      </Section>

      <Section id="upstream" {...sections.upstream}>
        <div class="space-y-6">
          <UpstreamList items={upstreamContributions} />
          <SubSection title={<>All {upstreamMerged} merged PRs, by repo</>}>
            <UpstreamIndex repos={upstreamRepos} singles={upstreamSingles} />
          </SubSection>
        </div>
      </Section>
    </main>
  );
}
