import { createSignal, Show } from "solid-js";

/**
 * Privacy- and performance-preserving YouTube facade: renders a static poster + play button
 * (zero third-party JS/cookies on page load) and swaps to a `youtube-nocookie.com` iframe on click.
 * Also works without JS as a direct link to YouTube.
 */
export function YouTubeEmbed(props: { id: string; title: string }) {
  const [playing, setPlaying] = createSignal(false);
  const watchUrl = () => `https://www.youtube.com/watch?v=${props.id}`;
  const poster = () => `https://i.ytimg.com/vi/${props.id}/hqdefault.jpg`;
  const embed = () =>
    `https://www.youtube-nocookie.com/embed/${props.id}?autoplay=1`;

  return (
    <div class="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
      <Show
        when={playing()}
        fallback={
          <a
            href={watchUrl()}
            aria-label={`Play video: ${props.title}`}
            onClick={(event) => {
              // Keep Cmd/Ctrl/middle-click opening YouTube in a new tab.
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              )
                return;
              event.preventDefault();
              setPlaying(true);
            }}
            class="group relative block size-full"
          >
            <img
              src={poster()}
              alt={props.title}
              width="480"
              height="360"
              loading="lazy"
              class="size-full object-cover transition-transform duration-200 group-hover:scale-[1.01]"
            />
            <span
              aria-hidden="true"
              class="absolute inset-0 flex items-center justify-center bg-neutral-950/30 transition-colors group-hover:bg-neutral-950/20"
            >
              <span class="flex size-12 items-center justify-center rounded-full bg-background/90 text-foreground shadow-xs">
                ▶
              </span>
            </span>
          </a>
        }
      >
        <iframe
          src={embed()}
          title={props.title}
          class="size-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        />
      </Show>
    </div>
  );
}
