import { Show } from "solid-js";
import { PillLink } from "../atoms/pill-link";
import type { Href } from "../atoms/link";
import { Signature } from "./signature";

export function SiteFooter(props: {
  author: string;
  playHref: Href;
  backdropsHref: Href;
  gameActive: boolean;
}) {
  return (
    <footer class="mx-auto max-w-3xl border-t border-border/40 p-3 pt-6">
      <div class="flex flex-wrap items-center justify-between gap-4 px-2">
        <nav aria-label="Extras" class="flex items-center gap-3">
          <Show when={!props.gameActive}>
            <PillLink href={props.playHref} icon="gamepad-2" noscroll>
              Play platformer
            </PillLink>
          </Show>
          <PillLink href={props.backdropsHref} icon="palette">
            Backdrops
          </PillLink>
        </nav>
        <p class="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {props.author}
        </p>
        <Signature />
      </div>
    </footer>
  );
}
