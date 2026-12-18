import { Show } from "solid-js";
import { Icon } from "../atoms/icon";
import { PillLink } from "../atoms/pill-link";
import type { Href } from "../atoms/link";
import { Signature } from "./signature";

export function SiteFooter(props: {
  author: string;
  playHref: Href;
  backdropsHref: Href;
  writingHref: Href;
  gameActive: boolean;
}) {
  return (
    <footer class="mx-auto max-w-3xl border-t border-border/40 p-3 pt-6">
      <div class="flex flex-wrap items-center justify-between gap-4 px-2">
        <nav aria-label="Extras" class="flex items-center gap-3">
          <PillLink href={props.writingHref} icon="pen-line">
            Writing
          </PillLink>
          <PillLink href={props.backdropsHref} icon="palette">
            Backdrops
          </PillLink>
          {/* The platformer is an easter egg: a faint, unlabelled pad, not an advertised feature. */}
          <Show when={!props.gameActive}>
            <a
              href={props.playHref}
              noscroll
              aria-label="Secret level"
              title="?"
              class="grid size-7 place-items-center rounded-md text-muted-foreground/30 transition-colors hover:text-foreground focus-visible:text-foreground"
            >
              <Icon name="gamepad-2" class="size-3.5" />
            </a>
          </Show>
        </nav>
        <p class="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {props.author}
        </p>
        <Signature />
      </div>
    </footer>
  );
}
