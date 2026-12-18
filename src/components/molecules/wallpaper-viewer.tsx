import {
  Dialog,
  DialogBackdrop,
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
 * One wallpaper at full size over a dimmed page. Arrow keys and the side buttons step through the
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
      <DialogBackdrop class="fixed inset-0 z-50 bg-black/80 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <DialogContent
        class="fixed inset-0 z-50 grid place-items-center p-4 outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0 sm:p-16"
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
                <span class="rounded-full bg-black/50 px-3 py-1 text-xs text-white tabular-nums backdrop-blur-sm">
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
                          ? "size-4 fill-red-500 text-red-500"
                          : "size-4"
                      }
                    />
                  </Button>
                  <DialogClose
                    aria-label="Close"
                    class="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/70"
                  >
                    <Icon name="x" class="size-4" />
                  </DialogClose>
                </div>
              </div>
              <div class="fixed inset-x-0 bottom-4 flex justify-center gap-2 sm:inset-y-0 sm:bottom-auto sm:items-center sm:justify-between sm:px-4">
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
