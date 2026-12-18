import { cn } from "@site/cn";
import { useNavigate } from "@solidjs/router";
import { createSignal, Show } from "solid-js";
import { ScrambleText } from "../atoms/scramble-text";
import type { Href } from "../atoms/link";

export const NAMES = ["Rajaniraiyn", "Raj", "Rajagiri"] as const;

/** The concave corner that joins the name tab to the page edge it hangs from. */
function CornerCutout(props: {
  flip?: boolean;
  /** Shown only with a wallpaper saved, or only without one; always when unset. */
  only?: "wallpaper" | "plain";
}) {
  return (
    <svg
      viewBox="0 0 30 30"
      aria-hidden="true"
      class={cn(
        "size-7 shrink-0 fill-background",
        props.flip && "rotate-90",
        props.only === "wallpaper" && "hidden with-wallpaper:block",
        props.only === "plain" && "with-wallpaper:hidden",
      )}
    >
      <path d="M30 0H0V30C0 13.431 13.431 0 30 0Z" />
    </svg>
  );
}

/**
 * A tab that hangs from the top of the page. On home the name is the page's heading and cycles
 * through Rajaniraiyn, Raj and Rajagiri when pressed; elsewhere the whole bar leads home.
 * With a backdrop wallpaper saved, the tab centers and curves on both sides.
 */
export function SiteHeader(props: { home: Href; isHome: boolean }) {
  const navigate = useNavigate();
  const [index, setIndex] = createSignal(0);
  const name = () => NAMES[index()]!;

  const Label = () => (
    <span class="block font-pixel text-3xl leading-none font-extrabold uppercase">
      <ScrambleText text={name()} />
    </span>
  );

  return (
    <header
      class="sticky top-0 z-40 cursor-pointer select-none"
      onClick={() => props.isHome || navigate(String(props.home))}
    >
      <div class="h-1 w-full bg-background" />
      <div class="mx-auto max-w-3xl">
        {/* Centered with both corners curved while a wallpaper is saved: CSS, from the first frame. */}
        <div class="flex with-wallpaper:justify-center">
          <CornerCutout flip only="wallpaper" />
          <div class="site-name rounded-br-4xl bg-background py-3 pr-4 pl-2 with-wallpaper:rounded-b-4xl with-wallpaper:px-4">
            <Show
              when={props.isHome}
              fallback={
                <a href={props.home} title="Back to home" class="block py-2">
                  <Label />
                </a>
              }
            >
              <h1>
                <button
                  type="button"
                  title="Click to cycle Rajaniraiyn / Raj / Rajagiri"
                  class="block cursor-pointer py-2"
                  onClick={(event) => {
                    event.stopPropagation();
                    getSelection()?.removeAllRanges();
                    setIndex((current) => (current + 1) % NAMES.length);
                  }}
                >
                  <Label />
                </button>
              </h1>
            </Show>
          </div>
          <CornerCutout />
        </div>
        <CornerCutout only="plain" />
      </div>
    </header>
  );
}
