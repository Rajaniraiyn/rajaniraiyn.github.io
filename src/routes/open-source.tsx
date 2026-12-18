import { PillLink } from "@/components/atoms/pill-link";
import { LabGrid } from "@/components/molecules/lab-grid";
import { ProjectAccordion } from "@/components/molecules/project-accordion";
import { RepoList } from "@/components/molecules/repo-list";
import { SectionHeading } from "@/components/molecules/section-heading";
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
      "Every public project, experiment and upstream contribution by Raj (Rajaniraiyn Rajagiri): shipped libraries and CLIs, systems experiments, and merged PRs in other people’s projects.",
  },
};

/** The full lists behind the home page's curated sections, one anchor each: #projects, #lab, #upstream. */
export default function OpenSource() {
  return (
    <main class="@container space-y-12 px-2">
      <div class="space-y-4 px-2">
        <PillLink href={paths()} icon="arrow-left">
          Home
        </PillLink>
        <div class="space-y-1">
          <h1 class="font-pixel text-3xl font-bold uppercase">Open source</h1>
          <p class="text-sm text-muted-foreground">
            Everything public: what I ship, what I try, and what I fix in other
            people’s code.
          </p>
        </div>
      </div>

      <section aria-labelledby="projects" class="scroll-mt-20 space-y-4">
        <SectionHeading id="projects" {...sections.projects} />
        <div class="space-y-6 @md:px-5">
          <ProjectAccordion
            projects={projects}
            label={sections.projects.title}
          />
          <div class="space-y-2">
            <h3 class="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              More projects and the archive
            </h3>
            <RepoList repos={moreProjects} />
          </div>
        </div>
      </section>

      <section aria-labelledby="lab" class="scroll-mt-20 space-y-4">
        <SectionHeading id="lab" {...sections.lab} />
        <div class="space-y-6 @md:px-5">
          <LabGrid items={explorations} />
          <div class="space-y-2">
            <h3 class="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              More experiments
            </h3>
            <RepoList repos={moreExperiments} />
          </div>
        </div>
      </section>

      <section aria-labelledby="upstream" class="scroll-mt-20 space-y-4">
        <SectionHeading id="upstream" {...sections.upstream} />
        <div class="space-y-6 @md:px-5">
          <UpstreamList items={upstreamContributions} />
          <div class="space-y-2">
            <h3 class="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              All {upstreamMerged} merged PRs, by repo
            </h3>
            <UpstreamIndex repos={upstreamRepos} singles={upstreamSingles} />
          </div>
        </div>
      </section>
    </main>
  );
}
