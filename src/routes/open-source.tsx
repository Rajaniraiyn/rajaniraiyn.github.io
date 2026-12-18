import { For, Show } from "solid-js";
import { PillLink } from "@/components/atoms/pill-link";
import { LabGrid } from "@/components/molecules/lab-grid";
import { ProjectAccordion } from "@/components/molecules/project-accordion";
import { RepoList } from "@/components/molecules/repo-list";
import { Section, SubSection } from "@/components/molecules/section";
import { Upstream } from "@/components/molecules/upstream";
import { moreExperiments, moreProjects } from "@/data/open-source";
import { explorations, projects } from "@/data/projects";
import {
  communityMerged,
  communityRepoCount,
  pullsUrl,
  upstreamAlso,
  upstreamRepos,
} from "@/data/upstream";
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
// Community repos by PR count, then the employer's, which isn't counted.
const listed = upstreamRepos.toSorted(
  (a, b) => Number(Boolean(a.employer)) - Number(Boolean(b.employer)),
);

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
          <Upstream />
          <SubSection
            title={
              <>
                {communityMerged} merged PRs in {communityRepoCount} repos
              </>
            }
          >
            <ul class="divide-y divide-border text-sm">
              <For each={listed}>
                {(repo) => (
                  <li class="grid gap-0.5 py-2.5 @lg:grid-cols-[19rem_1fr] @lg:gap-4">
                    <a
                      href={pullsUrl(repo.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="flex min-h-6 items-baseline justify-between gap-2 font-medium hover:underline @lg:justify-start"
                    >
                      <span class="truncate">{repo.name}</span>
                      <span class="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {repo.pulls.length}
                      </span>
                    </a>
                    <p class="text-muted-foreground">
                      <Show when={repo.employer}>
                        <span class="mr-1.5 rounded-sm bg-employer px-1 text-xs text-foreground">
                          Employer, not counted
                        </span>
                      </Show>
                      {repo.note}
                    </p>
                  </li>
                )}
              </For>
            </ul>
            <p class="mt-3 text-sm text-muted-foreground">
              Also:{" "}
              <For each={upstreamAlso}>
                {(item, index) => (
                  <>
                    {index() > 0 && "; "}
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-foreground hover:underline"
                    >
                      {item.label}
                    </a>
                    , {item.detail}
                  </>
                )}
              </For>
              .
            </p>
          </SubSection>
        </div>
      </Section>
    </main>
  );
}
