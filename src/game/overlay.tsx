import { useSearchParams } from "@solidjs/router";
import { Portal } from "@solidjs/web";
import { createSignal, flush, For, onCleanup, onSettled, Show } from "solid-js";
import music from "@/assets/audio/8-bit-background.mp3?url";
import { Button } from "@/components/atoms/button";
import { Icon, type IconName } from "@/components/atoms/icon";
import { Kbd } from "@/components/atoms/kbd";
import { Modal } from "@/components/molecules/modal";
import { SUMMIT_WALLPAPER_ID } from "@/data/wallpapers";
import {
  createStored,
  GAME_MUSIC_KEY,
  GAME_PROGRESS_KEY,
  GAME_SOUND_KEY,
  store,
} from "@/lib/stored";
import { saveWallpaper, useWallpaper } from "@/lib/wallpaper";
import { celebrate } from "./confetti";
import {
  type Controls,
  createEngine,
  type Engine,
  JUMP_SPEED,
  type Pose,
} from "./engine";
import { PLATFORM_ENTER } from "./platform";
import { playSound, playSummit, startAudio, stopAudio } from "./sound";
import { Sprite } from "./sprites";

// By physical key (`code`), with `key` as the fallback for synthetic and remapped events.
const KEYS: Record<string, keyof Controls> = {
  a: "left",
  d: "right",
  w: "jump",
  s: "down",
  " ": "jump",
  Shift: "walk",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
  ArrowDown: "down",
  KeyS: "down",
  ShiftLeft: "walk",
  ShiftRight: "walk",
};

// Fluent Emoji's animated people, facing the way they move. In the air they keep running the same
// way, like the original: no spin.
const sprite = (pose: Pose, facing: -1 | 1) =>
  pose === "air"
    ? facing > 0
      ? Sprite.RUNNING_RIGHT
      : Sprite.RUNNING_LEFT
    : pose === "dance"
      ? Sprite.DANCING
      : pose === "stand"
        ? Sprite.STANDING
        : pose === "walk"
          ? facing > 0
            ? Sprite.WALKING_RIGHT
            : Sprite.WALKING_LEFT
          : facing > 0
            ? Sprite.RUNNING_RIGHT
            : Sprite.RUNNING_LEFT;

const HELP: readonly (readonly [string, readonly string[]])[] = [
  ["Move", ["A", "D", "←", "→"]],
  ["Jump (twice in the air)", ["W", "↑", "Space"]],
  ["Drop through", ["S", "↓"]],
  ["Walk", ["Shift"]],
];

/**
 * The platformer, loaded only with `?game=true`: an instructions dialog that preloads the sprites,
 * then the player, the HUD and the controls. Reaching the top of the page (the `data-summit` ledge)
 * the first time wins the game-tower backdrop. Leaving removes every trace: listeners, loop, audio.
 */
export function GameOverlay() {
  const [, setSearch] = useSearchParams();
  const [completed] = createStored(GAME_PROGRESS_KEY, false);
  const favorite = useWallpaper();
  const [intro, setIntro] = createSignal(true);
  const [summit, setSummit] = createSignal(false);
  const [running, setRunning] = createSignal(false);
  const [loaded, setLoaded] = createSignal(0);
  // Both remembered between games; on until turned off, since the game only starts from a click.
  const [sound, setSound] = createStored(GAME_SOUND_KEY, true);
  const [musicOn, setMusicOn] = createStored(GAME_MUSIC_KEY, true);
  const sprites = Object.values(Sprite);
  const ready = () => loaded() >= sprites.length;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let player: HTMLImageElement | undefined;
  let engine: Engine | undefined;
  let keys: AbortController | undefined;
  const audio = new Audio();
  audio.loop = true;
  audio.volume = 0.18; // under the effects, which carry the play

  const stop = () => {
    engine?.stop();
    keys?.abort();
    engine = keys = undefined;
    audio.pause();
    setRunning(false);
  };

  const start = () => {
    if (!player) return;
    stop();
    let shown = "";
    let drawn: Pose = "stand";
    let stillSince = 0;
    const image = player;
    engine = createEngine({
      reducedMotion,
      draw(x, y, facing, next, vy) {
        image.style.translate = `${x - 40}px ${y - 80}px`;
        const now = performance.now();
        // Stopping for a moment between steps keeps the run cycle going: stand only after a
        // short pause, so the animated sprite doesn't restart on every tap of a key.
        let pose = next;
        if (next === "stand" && (drawn === "walk" || drawn === "run")) {
          stillSince ||= now;
          if (now - stillSince < 120) pose = drawn;
        } else stillSince = 0;
        if (!reducedMotion) {
          // Stretch along the motion in the air, and a short squash on landing, from the feet.
          if (pose === "air") {
            const stretch = Math.min(Math.abs(vy) / JUMP_SPEED, 1) * 0.07;
            image.style.scale = `${1 - stretch} ${1 + stretch}`;
          } else if (drawn === "air") {
            image.style.scale = "";
            image.animate([{ scale: "1.08 0.9" }, { scale: "1 1" }], {
              duration: 170,
              easing: "cubic-bezier(0.3, 1.5, 0.5, 1)",
            });
          }
        }
        drawn = pose;
        const src = sprite(pose, facing);
        if (src !== shown) image.src = shown = src;
      },
      sound: (event, surface, intensity) =>
        sound() && playSound(event, surface, intensity),
    });
    keys = new AbortController();
    const control = (pressed: boolean) => (event: KeyboardEvent) => {
      const name =
        KEYS[event.code] ?? KEYS[event.key] ?? KEYS[event.key.toLowerCase()];
      if (!name || !engine || event.metaKey || event.ctrlKey || event.altKey)
        return;
      // Presses typed into a field or a dialog stay there; releases always count, so a key
      // held while a dialog opened can't stay stuck down.
      if (
        pressed &&
        event.target instanceof Element &&
        event.target.closest("input, textarea, [role=dialog]")
      )
        return;
      event.preventDefault();
      engine.controls[name] = pressed;
    };
    addEventListener("keydown", control(true), keys);
    addEventListener("keyup", control(false), keys);
    addEventListener(
      "blur",
      () =>
        engine &&
        Object.keys(engine.controls).forEach(
          (key) => (engine!.controls[key as keyof Controls] = false),
        ),
      keys,
    );
    // The engine starts once the dialog has closed and released the page's scroll lock,
    // so the page measures at its full height.
    setIntro(false);
    setRunning(true);
    startAudio();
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
    const listening = new AbortController();
    document.addEventListener(
      PLATFORM_ENTER,
      (event) => {
        if (
          !(event.target instanceof Element) ||
          !event.target.hasAttribute("data-summit") ||
          completed()
        )
          return;
        store(GAME_PROGRESS_KEY, true);
        // The reward dialog takes focus: let go of every key so the player doesn't walk on.
        if (engine)
          for (const key of Object.keys(engine.controls))
            engine.controls[key as keyof Controls] = false;
        if (sound()) playSummit();
        setSummit(true);
        if (!reducedMotion) celebrate();
      },
      listening,
    );
    return () => listening.abort();
  });
  onCleanup(() => {
    stop();
    stopAudio();
    audio.removeAttribute("src");
  });

  // The reward lands as a reveal: the new backdrop opens out in a circle from the button, as a
  // view transition (motion.css). Without the API, or with reduced motion, it just appears.
  const revealReward = (event: MouseEvent) => {
    const apply = () => {
      saveWallpaper(SUMMIT_WALLPAPER_ID);
      flush();
    };
    if (!("startViewTransition" in document) || reducedMotion) return apply();
    const root = document.documentElement;
    root.style.setProperty("--reveal-x", `${event.clientX}px`);
    root.style.setProperty("--reveal-y", `${event.clientY}px`);
    root.dataset.reveal = "";
    const transition = document.startViewTransition(apply);
    void transition.finished.finally(() => delete root.dataset.reveal);
  };

  const toggleMusic = () => {
    setMusicOn(!musicOn());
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
          src={Sprite.STANDING}
          alt=""
          aria-hidden="true"
          width={80}
          height={80}
          class={[
            "pointer-events-none absolute top-0 left-0 z-100 size-20 origin-bottom transition-opacity duration-300",
            { "opacity-0": !running() },
          ]}
        />
      </Portal>

      <Modal
        open={intro()}
        onOpenChange={(open) => open || engine || quit()}
        onOpenChangeComplete={(open) => open || engine?.start()}
        icon="gamepad-2"
        title="Platform Game"
        description="Navigate through this interactive portfolio using platformer controls"
      >
        <p class="text-sm text-muted-foreground">
          <Show
            when={completed()}
            fallback="Reach the pinnacle of this world (page) and discover what's at the top!"
          >
            Summit reached. Explore freely or chase a new high.
          </Show>
        </p>
        <dl class="divide-y divide-border text-sm">
          <For each={HELP}>
            {([action, keys]) => (
              <div class="flex items-center justify-between gap-4 py-2">
                <dt class="text-muted-foreground">{action}</dt>
                <dd class="flex gap-1">
                  <For each={keys}>{(key) => <Kbd>{key}</Kbd>}</For>
                </dd>
              </div>
            )}
          </For>
        </dl>
        <Button variant="solid" size="lg" disabled={!ready()} onClick={start}>
          <Icon
            name={ready() ? "play" : "loader-circle"}
            class={
              ready()
                ? "size-4"
                : "size-4 animate-spin motion-reduce:animate-none"
            }
          />
          {ready()
            ? "Start Game"
            : `Loading ${Math.round((loaded() / sprites.length) * 100)}%`}
        </Button>
      </Modal>

      <Modal
        open={summit()}
        onOpenChange={setSummit}
        icon="mountain"
        title="Summit reached"
        description="You climbed from the footer all the way to the top. Take the view with you, or keep wandering."
      >
        <div class="grid gap-2">
          <Show when={favorite()?.id !== SUMMIT_WALLPAPER_ID}>
            <Button variant="outline" size="lg" onClick={revealReward}>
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
            <Button
              variant="outline"
              size="icon"
              aria-label="Background music"
              aria-pressed={musicOn() ? "true" : "false"}
              onClick={toggleMusic}
            >
              <Icon
                name="music"
                class={musicOn() ? "size-4" : "size-4 opacity-40"}
              />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Game sounds"
              aria-pressed={sound() ? "true" : "false"}
              onClick={() => setSound(!sound())}
            >
              <Icon name={sound() ? "volume-2" : "volume-x"} class="size-4" />
            </Button>
            <Button variant="destructive" onClick={quit}>
              <Icon name="square" class="size-4" />
              Stop Game
            </Button>
          </div>
          <TouchControls controls={() => engine?.controls} />
        </Portal>
      </Show>
    </>
  );
}

/** Hold-to-press buttons, for touch and mouse alike. Pointer capture keeps a press while the thumb slides. */
function TouchControls(props: { controls: () => Controls | undefined }) {
  const set = (name: keyof Controls, pressed: boolean) => {
    const controls = props.controls();
    if (controls) controls[name] = pressed;
  };
  const Control = (control: {
    name: keyof Controls;
    label: string;
    icon: IconName;
    primary?: boolean;
  }) => (
    <button
      type="button"
      aria-label={control.label}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        set(control.name, true);
      }}
      onPointerUp={() => set(control.name, false)}
      onPointerCancel={() => set(control.name, false)}
      onContextMenu={(event) => event.preventDefault()}
      class={[
        "grid size-14 touch-none place-items-center rounded-full border shadow-lg backdrop-blur-sm transition-transform select-none active:scale-95",
        control.primary
          ? "size-16 border-primary/40 bg-primary/90 text-primary-foreground"
          : "border-border bg-background/90 active:bg-accent",
      ]}
    >
      <Icon name={control.icon} class="size-6" />
    </button>
  );
  return (
    <div class="pointer-events-none fixed inset-x-0 bottom-0 z-50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pointer-fine:hidden">
      <div class="pointer-events-auto mx-auto flex max-w-lg items-end justify-between gap-4">
        <div class="flex items-end gap-3">
          <Control name="left" label="Move left" icon="chevron-left" />
          <Control name="right" label="Move right" icon="chevron-right" />
          <Control name="down" label="Drop through" icon="chevron-down" />
        </div>
        <Control name="jump" label="Jump" icon="arrow-up" primary />
      </div>
    </div>
  );
}
