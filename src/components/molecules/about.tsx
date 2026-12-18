import { For } from "solid-js";
import { about } from "@/data/about";
import { site } from "@/site";
import { platform } from "@/game/platform";

/**
 * The opening paragraphs, with a marker under two phrases (`.about-mark`, motion.css). The first
 * paragraph is the top ledge of the page, the game's summit.
 */
export function About() {
  return (
    <section
      aria-label="About"
      class="space-y-3 text-sm leading-relaxed text-pretty @lg:text-base"
    >
      <For each={about}>
        {(paragraph, index) => (
          <p {...(index() === 0 ? platform("carpet", { summit: true }) : {})}>
            <For each={paragraph}>
              {(part) =>
                typeof part === "string" ? (
                  part
                ) : (
                  <mark class="about-mark">{part.mark}</mark>
                )
              }
            </For>
          </p>
        )}
      </For>
      <p class="text-xs text-muted-foreground @lg:text-sm">
        Reach me at{" "}
        <a
          href={`mailto:${site.email}`}
          class="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        >
          {site.email}
        </a>
      </p>
    </section>
  );
}
