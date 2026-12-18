import { For, Match, Switch, useContext } from "solid-js";
import { about, type AboutRun } from "@/data/about";
import { GameHostContext, platform, summitEvents } from "@/game/host";
import { createStored, GAME_PROGRESS_KEY } from "@/lib/stored";

/** The opening paragraphs. Highlights are carpet platforms; the first one is the game's summit. */
export function About() {
  const host = useContext(GameHostContext);
  const [completed] = createStored(GAME_PROGRESS_KEY, false);
  let first = true;

  const Highlight = (props: { text: string; summit: boolean }) => (
    <mark
      ref={platform({
        surface: "carpet",
        ...(props.summit && { events: summitEvents(host, completed) }),
      })}
      class="text-highlight rounded-sm px-px text-inherit mix-blend-multiply dark:mix-blend-normal"
    >
      {props.text}
    </mark>
  );

  const Run = (props: { run: AboutRun }) => (
    <Switch fallback={<>{props.run as string}</>}>
      <Match
        when={
          typeof props.run === "object" && "strong" in props.run && props.run
        }
      >
        {(run) => <strong class="font-semibold">{run().strong}</strong>}
      </Match>
      <Match
        when={
          typeof props.run === "object" && "highlight" in props.run && props.run
        }
      >
        {(run) => {
          const summit = first;
          first = false;
          return <Highlight text={run().highlight} summit={summit} />;
        }}
      </Match>
    </Switch>
  );

  return (
    <section
      aria-label="About"
      class="space-y-3 px-2 text-sm leading-relaxed @sm:text-base"
    >
      <For each={about}>
        {(paragraph) => (
          <p>
            <For each={paragraph}>{(run) => <Run run={run} />}</For>
          </p>
        )}
      </For>
    </section>
  );
}
