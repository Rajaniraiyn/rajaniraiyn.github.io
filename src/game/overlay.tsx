import { useSearchParams } from "@solidjs/router";
import { Portal } from "@solidjs/web";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/solid/tooltip";
import {
  createSignal,
  For,
  onCleanup,
  onSettled,
  Show,
  useContext,
} from "solid-js";
import music from "@/assets/audio/8-bit-background.mp3?url";
import { Button } from "@/components/atoms/button";
import { Icon, type IconName } from "@/components/atoms/icon";
import { Kbd } from "@/components/atoms/kbd";
import { Modal } from "@/components/molecules/modal";
import { findWallpaper, SUMMIT_WALLPAPER_ID } from "@/data/wallpapers";
import {
  createStored,
  FAVORITE_WALLPAPER_KEY,
  GAME_PROGRESS_KEY,
} from "@/lib/stored";
import { celebrate } from "./confetti";
import { PlatformerEngine, type VirtualControls } from "./engine";
import { GameHostContext, SUMMIT_LEFT, SUMMIT_REACHED } from "./host";
import { createSurfaceSoundHandler } from "./soundscape";
import { Sprite } from "./sprites";
import type { GameSoundHandler } from "./types";

const SILENT: GameSoundHandler = () => {};

const KEYS: readonly (readonly [string, readonly (readonly string[])[]])[] = [
  [
    "Move Left/Right",
    [
      ["A", "D"],
      ["←", "→"],
    ],
  ],
  ["Jump", [["W", "↑", "Space"]]],
  ["Walk (slower)", [["Shift"]]],
];

/**
 * The platformer, loaded only with `?game=true`: an instructions dialog that preloads the sprites,
 * then the player, the HUD and the controls. The page's platforms were registered all along; the
 * engine attaches to them on start and detaches on stop.
 */
export function GameOverlay() {
  const host = useContext(GameHostContext);
  const [, setSearch] = useSearchParams();
  const [completed] = createStored(GAME_PROGRESS_KEY, false);
  const [favorite, setFavorite] = createStored<string | null>(
    FAVORITE_WALLPAPER_KEY,
    null,
  );
  const [intro, setIntro] = createSignal(true);
  const [summit, setSummit] = createSignal(false);
  const [running, setRunning] = createSignal(false);
  const [loaded, setLoaded] = createSignal(0);
  const [sound, setSound] = createSignal(true);
  const [musicOn, setMusicOn] = createSignal(true);
  const sprites = Object.values(Sprite);
  const progress = () => Math.round((loaded() / sprites.length) * 100);

  let player: HTMLImageElement | undefined;
  let engine: PlatformerEngine | undefined;
  let detach: (() => void) | undefined;
  let soundscape: GameSoundHandler | undefined;
  const audio = new Audio();
  audio.loop = true;
  audio.volume = 0.3;

  const stop = () => {
    detach?.();
    engine?.dispose();
    engine = detach = undefined;
    audio.pause();
    setRunning(false);
  };

  const start = () => {
    if (!player || !host) return;
    stop();
    soundscape ??= createSurfaceSoundHandler();
    engine = new PlatformerEngine(player, {
      onSound: sound() ? soundscape : SILENT,
    });
    detach = host.attach(engine);
    engine.start();
    setIntro(false);
    setRunning(true);
    if (musicOn()) {
      audio.src ||= music;
      audio.play().catch(() => {});
    }
  };

  const quit = () => {
    setSummit(false);
    stop();
    setSearch({ game: undefined }, { replace: true, scroll: false });
  };

  onSettled(() => {
    for (const src of sprites) {
      const image = new Image();
      image.onload = image.onerror = () => setLoaded((count) => count + 1);
      image.src = src;
    }
    const reached = () => {
      setSummit(true);
      celebrate();
    };
    const left = () => setSummit(false);
    host?.events.addEventListener(SUMMIT_REACHED, reached);
    host?.events.addEventListener(SUMMIT_LEFT, left);
    return () => {
      host?.events.removeEventListener(SUMMIT_REACHED, reached);
      host?.events.removeEventListener(SUMMIT_LEFT, left);
    };
  });
  onCleanup(() => {
    stop();
    audio.removeAttribute("src");
  });

  const toggleSound = () => {
    setSound((on) => !on);
    engine?.updateOptions({ onSound: (sound() && soundscape) || SILENT });
  };
  const toggleMusic = () => {
    setMusicOn((on) => !on);
    if (!running()) return;
    if (musicOn()) {
      audio.src ||= music;
      audio.play().catch(() => {});
    } else audio.pause();
  };

  return (
    <>
      <Portal>
        <img
          ref={player}
          alt=""
          aria-hidden="true"
          width={80}
          height={80}
          class={[
            "pointer-events-none z-100 size-20 will-change-transform transition-opacity duration-300",
            { "opacity-0": !running() },
          ]}
          style={{ translate: "-50% 0", "margin-left": "-1.5rem" }}
        />
      </Portal>

      <Modal
        open={intro()}
        onOpenChange={(open) => open || quit()}
        icon="gamepad-2"
        title="Platform Game"
        description="Navigate through this interactive portfolio using platformer controls"
      >
        <Show
          when={loaded() >= sprites.length}
          fallback={
            <div class="grid justify-items-center gap-4 py-4">
              <Icon name="loader-circle" class="size-7 animate-spin" />
              <div class="w-full space-y-2">
                <div class="flex justify-between text-xs text-muted-foreground">
                  <span>Loading assets...</span>
                  <span class="tabular-nums">{progress()}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Loading assets"
                  aria-valuenow={progress()}
                  class="h-1.5 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    class="h-full rounded-full bg-primary transition-[width] duration-300"
                    style={{ width: `${progress()}%` }}
                  />
                </div>
              </div>
            </div>
          }
        >
          <div class="space-y-4">
            <div class="space-y-1.5 rounded-xl bg-muted p-4">
              <h3 class="text-xs font-semibold tracking-wide uppercase">
                Objective
              </h3>
              <p class="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                <Show
                  when={completed()}
                  fallback="Reach the pinnacle of this world (page) and discover what's at the top!"
                >
                  <Icon name="check" class="mt-0.5 size-4 shrink-0" />
                  Summit reached. Explore freely or chase a new high.
                </Show>
              </p>
            </div>
            <div class="space-y-1">
              <h3 class="text-xs font-semibold tracking-wide uppercase">
                Controls
              </h3>
              <dl class="divide-y divide-border text-sm">
                <For each={KEYS}>
                  {([action, groups]) => (
                    <div class="flex items-center justify-between gap-4 py-2">
                      <dt class="text-muted-foreground">{action}</dt>
                      <dd class="flex items-center gap-1">
                        <For each={groups}>
                          {(keys, index) => (
                            <>
                              <Show when={index() > 0}>
                                <span class="mx-1 text-xs text-muted-foreground">
                                  or
                                </span>
                              </Show>
                              <For each={keys}>{(key) => <Kbd>{key}</Kbd>}</For>
                            </>
                          )}
                        </For>
                      </dd>
                    </div>
                  )}
                </For>
                <div class="flex items-center justify-between gap-4 py-2 @md:hidden pointer-fine:hidden">
                  <dt class="text-muted-foreground">Touch controls</dt>
                  <dd class="text-xs text-muted-foreground">
                    On-screen buttons while playing
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Show>
        <Button
          variant="solid"
          size="lg"
          disabled={loaded() < sprites.length}
          onClick={start}
        >
          <Icon name="play" class="size-4" />
          Start Game
        </Button>
      </Modal>

      <Modal
        open={summit()}
        onOpenChange={setSummit}
        icon="mountain"
        title="Summit reached"
        description="You climbed from the footer to the first highlight on the page. Take the view with you, or keep wandering."
      >
        <div class="grid gap-2">
          <Show when={findWallpaper(favorite())?.id !== SUMMIT_WALLPAPER_ID}>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setFavorite(SUMMIT_WALLPAPER_ID)}
            >
              <Icon name="heart" class="size-4" />
              Set summit wallpaper
            </Button>
          </Show>
          <Button variant="solid" size="lg" onClick={quit}>
            Continue exploring
          </Button>
        </div>
      </Modal>

      <Show when={running()}>
        <Portal>
          <div class="pointer-events-none fixed top-4 left-4 z-50">
            <span class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/95 px-2.5 py-1 text-xs shadow-lg backdrop-blur-sm">
              <Icon
                name={completed() ? "check" : "mountain"}
                class="size-3.5"
              />
              {completed() ? "Summit conquered" : "Reach the summit"}
            </span>
          </div>
          <div class="fixed top-4 right-4 z-50 flex gap-2">
            <ToggleButton
              icon="music"
              pressed={musicOn()}
              label={
                musicOn()
                  ? "Disable Background Music"
                  : "Enable Background Music"
              }
              onClick={toggleMusic}
            />
            <ToggleButton
              icon={sound() ? "volume-2" : "volume-x"}
              pressed={sound()}
              label={sound() ? "Disable Game Sounds" : "Enable Game Sounds"}
              onClick={toggleSound}
            />
            <Button variant="destructive" onClick={quit}>
              <Icon name="square" class="size-4" />
              Stop Game
            </Button>
          </div>
          <KeyHints />
          <TouchControls
            set={(controls) => engine?.setVirtualControls(controls)}
          />
        </Portal>
      </Show>
    </>
  );
}

function ToggleButton(props: {
  icon: IconName;
  label: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <Tooltip delay={0}>
      <TooltipTrigger
        render={(part) => (
          <Button
            {...part}
            variant="outline"
            size="icon"
            aria-pressed={props.pressed ? "true" : "false"}
            onClick={props.onClick}
          />
        )}
      >
        <Icon name={props.icon} class="size-4" />
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        sideOffset={6}
        class="z-50 rounded-md bg-foreground px-2 py-1 text-xs text-background transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0"
      >
        {props.label}
      </TooltipContent>
    </Tooltip>
  );
}

function KeyHints() {
  const hints = [
    [["A", "D"], "Move"],
    [["W"], "Jump"],
    [["Shift"], "Walk"],
    [["Space"], "Jump"],
  ] as const;
  return (
    <div class="pointer-events-none fixed inset-x-0 bottom-3 z-40 hidden justify-center pointer-fine:flex">
      <div class="flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-border bg-card/95 px-4 py-2 shadow-lg backdrop-blur-sm">
        <For each={hints}>
          {([keys, action]) => (
            <span class="flex items-center gap-1.5 text-xs text-muted-foreground">
              <For each={keys}>{(key) => <Kbd>{key}</Kbd>}</For>
              {action}
            </span>
          )}
        </For>
      </div>
    </div>
  );
}

/** Hold-to-press buttons for touch screens. Pointer capture keeps a press alive when the thumb slides off. */
function TouchControls(props: { set: (controls: VirtualControls) => void }) {
  const pressed = new Map<number, keyof VirtualControls>();
  const press = (control: keyof VirtualControls) => (event: PointerEvent) => {
    event.preventDefault();
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    pressed.set(event.pointerId, control);
    props.set({ [control]: true });
  };
  const release = (event: PointerEvent) => {
    const control = pressed.get(event.pointerId);
    if (!control) return;
    pressed.delete(event.pointerId);
    props.set({ [control]: false });
  };
  const Control = (control: {
    name: keyof VirtualControls;
    label: string;
    icon: IconName;
    size: string;
    primary?: boolean;
  }) => (
    <button
      type="button"
      aria-label={control.label}
      onPointerDown={press(control.name)}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      class={`grid touch-none place-items-center rounded-full border shadow-lg backdrop-blur-sm transition-transform select-none active:scale-95 ${control.size} ${
        control.primary
          ? "border-primary/40 bg-primary/90 text-primary-foreground"
          : "border-border bg-background/90 active:bg-accent"
      }`}
    >
      <Icon name={control.icon} class="size-6" />
    </button>
  );
  return (
    <div class="pointer-events-none fixed inset-x-0 bottom-0 z-50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pointer-fine:hidden">
      <div class="pointer-events-auto mx-auto flex max-w-lg items-end justify-between gap-4">
        <div class="flex items-end gap-3">
          <Control
            name="left"
            label="Move left"
            icon="chevron-left"
            size="size-14"
          />
          <Control
            name="right"
            label="Move right"
            icon="chevron-right"
            size="size-14"
          />
          <Control
            name="walk"
            label="Walk slower"
            icon="footprints"
            size="size-12"
          />
        </div>
        <Control
          name="jump"
          label="Jump"
          icon="arrow-up"
          size="size-16"
          primary
        />
      </div>
    </div>
  );
}
