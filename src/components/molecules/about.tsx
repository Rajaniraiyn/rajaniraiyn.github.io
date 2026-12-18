import { For } from "solid-js";
import { about } from "@/data/about";
import { platform } from "@/game/platform";

/** The opening paragraphs. The first is the top ledge of the page, the game's summit. */
export function About() {
  return (
    <section
      aria-label="About"
      class="space-y-3 px-2 text-sm leading-relaxed text-pretty @lg:text-base"
    >
      <For each={about}>
        {(paragraph, index) => (
          <p {...(index() === 0 ? platform("carpet", { summit: true }) : {})}>
            {paragraph}
          </p>
        )}
      </For>
    </section>
  );
}
