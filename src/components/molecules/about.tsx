import { For, Match, Switch } from "solid-js";
import { about, type AboutRun } from "@/data/about";
import { platform } from "@/game/platform";

const highlight = (run: AboutRun) =>
  typeof run === "object" && "highlight" in run ? run : undefined;
const strong = (run: AboutRun) =>
  typeof run === "object" && "strong" in run ? run : undefined;
const firstHighlight = about.flat().find(highlight);

/** The opening paragraphs. Highlights are carpet platforms; the first one is the game's summit. */
export function About() {
  return (
    <section
      aria-label="About"
      class="space-y-3 px-2 text-sm leading-relaxed @lg:text-base"
    >
      <For each={about}>
        {(paragraph) => (
          <p>
            <For each={paragraph}>
              {(run) => (
                <Switch fallback={run as string}>
                  <Match when={strong(run)}>
                    {(bold) => (
                      <strong class="font-semibold">{bold().strong}</strong>
                    )}
                  </Match>
                  <Match when={highlight(run)}>
                    {(marked) => (
                      <mark
                        {...platform("carpet", {
                          summit: run === firstHighlight,
                        })}
                        class="text-highlight rounded-sm px-px"
                      >
                        {marked().highlight}
                      </mark>
                    )}
                  </Match>
                </Switch>
              )}
            </For>
          </p>
        )}
      </For>
    </section>
  );
}
