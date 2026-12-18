import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/solid/dialog";
import { Show } from "solid-js";
import type { Wallpaper } from "@/data/wallpapers";
import { Button } from "../atoms/button";
import { Icon } from "../atoms/icon";

const label = (id: string) => id.replaceAll("-", " ");

/**
 * One wallpaper at full size over a dimmed page: the dialog fills the viewport instead of ui-sdk's
 * default card. Arrow keys and the side buttons step through the
 * set; the heart saves it as the site's backdrop.
 */
export function WallpaperViewer(props: {
  wallpaper: Wallpaper | undefined;
  position: string;
  saved: boolean;
  onStep: (by: -1 | 1) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <Dialog
      open={props.wallpaper !== undefined}
      onOpenChange={(open) => open || props.onClose()}
    >
      <DialogContent
        class="fixed inset-0 z-50 m-0 grid size-full max-h-none place-items-center overflow-visible rounded-none border-0 bg-transparent p-4 shadow-none outline-none backdrop:bg-scrim-strong backdrop:backdrop-blur-md transition-[opacity,scale] duration-200 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0 sm:p-16"
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key === "ArrowLeft") props.onStep(-1);
          if (event.key === "ArrowRight") props.onStep(1);
        }}
      >
        <Show when={props.wallpaper}>
          {(wallpaper) => (
            <>
              <DialogTitle class="sr-only">{label(wallpaper().id)}</DialogTitle>
              <DialogDescription class="sr-only">
                Wallpaper {props.position}. Use the arrow keys to browse.
              </DialogDescription>
              <img
                src={wallpaper().src}
                width={wallpaper().width}
                height={wallpaper().height}
                alt=""
                class="max-h-full w-auto max-w-full rounded-2xl object-contain shadow-2xl [image-rendering:pixelated] corner-squircle"
                style={{
                  "view-transition-name": `wallpaper-${wallpaper().id}`,
                }}
              />
              <div class="fixed inset-x-0 top-4 flex items-center justify-between px-4">
                <span class="rounded-full bg-scrim px-3 py-1 text-xs text-scrim-foreground tabular-nums backdrop-blur-sm">
                  {props.position}
                </span>
                <div class="flex gap-2">
                  <Button
                    variant="overlay"
                    size="icon"
                    aria-label={
                      props.saved ? "Saved as backdrop" : "Set as backdrop"
                    }
                    aria-pressed={props.saved ? "true" : "false"}
                    onClick={() => props.onSave()}
                  >
                    <Icon
                      name="heart"
                      class={
                        props.saved
                          ? "size-4 fill-destructive text-destructive"
                          : "size-4"
                      }
                    />
                  </Button>
                  <DialogClose
                    aria-label="Close"
                    class="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-scrim text-scrim-foreground backdrop-blur-sm hover:bg-scrim-strong"
                  >
                    <Icon name="x" class="size-4" />
                  </DialogClose>
                </div>
              </div>
              <div class="pointer-events-none fixed inset-x-0 bottom-4 flex justify-center gap-2 *:pointer-events-auto sm:top-0 sm:bottom-0 sm:items-center sm:justify-between sm:px-4">
                <Button
                  variant="overlay"
                  size="icon-lg"
                  aria-label="Previous"
                  onClick={() => props.onStep(-1)}
                >
                  <Icon name="chevron-left" class="size-5" />
                </Button>
                <Button
                  variant="overlay"
                  size="icon-lg"
                  aria-label="Next"
                  onClick={() => props.onStep(1)}
                >
                  <Icon name="chevron-right" class="size-5" />
                </Button>
              </div>
            </>
          )}
        </Show>
      </DialogContent>
    </Dialog>
  );
}
