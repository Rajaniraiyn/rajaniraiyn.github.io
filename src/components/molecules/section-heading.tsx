import { Show } from "solid-js";
import { platform } from "@/game/host";

/** A section's pixel-font title (a wooden platform in the game) and its optional one-liner. */
export function SectionHeading(props: {
  id: string;
  title: string;
  description?: string | undefined;
}) {
  return (
    <div class="space-y-1 px-2">
      <h2
        id={props.id}
        ref={platform({
          surface: "wood",
          collisionSides: { top: true, bottom: true, left: true, right: true },
        })}
        class="w-fit font-pixel text-2xl font-bold uppercase"
      >
        {props.title}
      </h2>
      <Show when={props.description}>
        <p class="text-xs text-muted-foreground">{props.description}</p>
      </Show>
    </div>
  );
}
