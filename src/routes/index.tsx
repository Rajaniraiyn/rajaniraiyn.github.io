import { For, Loading, lazy, Show } from "solid-js";
import { Icon } from "@/components/atoms/icon";
import { Link } from "@/components/atoms/link";
import { Portrait } from "@/components/atoms/portrait";
import { JourneyAccordion } from "@/components/molecules/journey-accordion";
import {
  about,
  contributions,
  journey,
  projects,
  starsOf,
} from "@/data/profile";
import { paths } from "@/router";
import { site } from "@/site";

const GitHubActivity = lazy(
  () => import("@/components/molecules/github-activity"),
  { export: "GitHubActivity" },
);

export const route = { info: { title: site.author } };

// schema.org ProfilePage: what search engines read to tie this page to the person and their profiles.
const profilePage = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: site.author,
    url: site.url.href,
    image: site.image,
    description: site.description,
    jobTitle: journey[0]?.role,
    worksFor: journey[0]
      ? {
          "@type": "Organization",
          name: journey[0].company,
          url: journey[0].links[0]?.href,
        }
      : undefined,
    sameAs: site.profiles.map((profile) => profile.url),
  },
};

export default function Home() {
  return (
    <main class="flex flex-col">
      <script
        type="application/ld+json"
        // `<` escaped so the JSON can't close the script element.
        innerHTML={JSON.stringify(profilePage).replaceAll("<", "\\u003c")}
      />

      {/* Single portrait + heading: sticks into the top header and morphs continuously on scroll. */}
      <div class="home-identity flex h-20 items-center gap-5">
        <Portrait variant="hero" alt={site.imageAlt} />
        <h1 class="vt-author m-0 w-fit shrink-0 text-3xl leading-9 font-semibold tracking-tight">
          {site.author}
        </h1>
      </div>

      <p class="m-0 mt-4 max-w-prose text-sm text-muted-foreground">{about}</p>

      <div class="mt-14 flex flex-col gap-14">
        <section aria-labelledby="journey-heading" class="flex flex-col gap-3">
          <h2
            id="journey-heading"
            class="m-0 text-xs font-medium tracking-wider text-muted-foreground uppercase"
          >
            Journey
          </h2>
          <JourneyAccordion items={journey} />
        </section>

        <section aria-labelledby="projects-heading" class="flex flex-col gap-4">
          <div class="flex items-baseline justify-between gap-4">
            <h2
              id="projects-heading"
              class="m-0 text-xs font-medium tracking-wider text-muted-foreground uppercase"
            >
              Open Source
            </h2>
            <Link
              href="https://github.com/Rajaniraiyn"
              rel="noopener noreferrer"
            >
              <span class="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <span>GitHub</span>
                <Icon name="arrow-up-right" class="size-3.5" />
              </span>
            </Link>
          </div>

          <ul class="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-5 p-0 sm:grid-cols-2">
            <For each={projects}>
              {(project) => (
                <li class="flex min-w-0 flex-col gap-1">
                  <div class="flex items-baseline justify-between gap-2">
                    <Link href={project.url} rel="noopener noreferrer">
                      <span class="font-medium">{project.name}</span>
                    </Link>
                    <span class="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                      <span>{project.stack}</span>
                      <Show when={starsOf(project.repo)}>
                        {(stars) => (
                          <span class="inline-flex items-center gap-0.5">
                            <Icon name="star" class="size-3" />
                            {stars()}
                          </span>
                        )}
                      </Show>
                    </span>
                  </div>
                  <p class="m-0 text-sm text-muted-foreground">
                    {project.summary}
                    <Show when={project.site}>
                      {(url) => (
                        <>
                          {" "}
                          <Link href={url()} rel="noopener noreferrer">
                            <span class="inline-flex items-center gap-0.5 text-xs">
                              <span>Demo</span>
                              <Icon name="arrow-up-right" class="size-3" />
                            </span>
                          </Link>
                        </>
                      )}
                    </Show>
                  </p>
                </li>
              )}
            </For>
          </ul>

          <p class="m-0 pt-2 text-xs text-muted-foreground">
            Upstream:{" "}
            <For each={contributions}>
              {(entry, index) => (
                <>
                  <Show when={index() > 0}> · </Show>
                  <Link href={entry.url} rel="noopener noreferrer">
                    {entry.project}
                  </Link>{" "}
                  ({entry.summary})
                </>
              )}
            </For>
          </p>
        </section>

        <section aria-labelledby="activity-heading" class="flex flex-col gap-3">
          <div class="flex items-baseline justify-between gap-4">
            <h2
              id="activity-heading"
              class="m-0 text-xs font-medium tracking-wider text-muted-foreground uppercase"
            >
              Activity
            </h2>
            <Link href={paths.feed}>
              <span class="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <span>Feed</span>
                <Icon name="arrow-up-right" class="size-3.5" />
              </span>
            </Link>
          </div>
          <Loading fallback={<div class="h-36" />}>
            <GitHubActivity />
          </Loading>
        </section>
      </div>
    </main>
  );
}
