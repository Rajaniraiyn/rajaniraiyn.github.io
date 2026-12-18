import { createGameSoundHandler } from "./engine";
import {
  GameSoundEvent,
  GameSurface,
  type GameSoundHandler,
  type GameSoundMap,
  type GameSoundPayload,
} from "./types";

// Kenney's impact and footstep packs (CC0).
const files = import.meta.glob<string>("../assets/audio/*.ogg", {
  eager: true,
  query: "?url",
  import: "default",
});

type SoundVariant = {
  src: string;
  volume?: number;
  playbackRate?: number | [number, number];
};

type SurfaceSounds = Partial<Record<GameSoundEvent, SoundVariant[]>>;

/** The five takes of one recording, like `footstep_wood_000` to `_004`. */
const variants = (
  name: string,
  defaults: Omit<SoundVariant, "src">,
): SoundVariant[] =>
  [0, 1, 2, 3, 4].map((take) => ({
    src: files[`../assets/audio/${name}_00${take}.ogg`]!,
    ...defaults,
  }));

const footstepCarpet = variants("footstep_carpet", {
  volume: 0.5,
  playbackRate: [0.95, 1.05],
});
const footstepConcrete = variants("footstep_concrete", {
  volume: 0.6,
  playbackRate: [0.95, 1.05],
});
const footstepGrass = variants("footstep_grass", {
  volume: 0.55,
  playbackRate: [0.9, 1.05],
});
const footstepSnow = variants("footstep_snow", {
  volume: 0.6,
  playbackRate: [0.9, 1.1],
});
const footstepWood = variants("footstep_wood", {
  volume: 0.6,
  playbackRate: [0.95, 1.05],
});
const impactBell = variants("impactBell_heavy", {
  volume: 0.7,
  playbackRate: [0.9, 1.05],
});
const impactConcrete = variants("impactGeneric_light", {
  volume: 0.65,
  playbackRate: [0.9, 1.05],
});
const impactGlass = variants("impactGlass_medium", {
  volume: 0.6,
  playbackRate: [0.95, 1.1],
});
const impactMetal = variants("impactMetal_medium", {
  volume: 0.6,
  playbackRate: [0.9, 1.1],
});
const impactPlate = variants("impactPlate_medium", {
  volume: 0.65,
  playbackRate: [0.9, 1.1],
});
const impactSoft = variants("impactSoft_medium", {
  volume: 0.55,
  playbackRate: [0.9, 1.05],
});
const impactSnow = variants("impactSoft_medium", {
  volume: 0.5,
  playbackRate: [0.85, 1.05],
});
const impactWood = variants("impactWood_medium", {
  volume: 0.7,
  playbackRate: [0.95, 1.05],
});

const surface = (
  footstep: SoundVariant[] | undefined,
  impact: SoundVariant[],
): SurfaceSounds => ({
  ...(footstep && { [GameSoundEvent.FOOTSTEP]: footstep }),
  [GameSoundEvent.LAND]: impact,
  [GameSoundEvent.COLLIDE]: impact,
});

const library: Partial<Record<GameSurface, SurfaceSounds>> = {
  [GameSurface.DEFAULT]: surface(footstepWood, impactWood),
  [GameSurface.WOOD]: surface(footstepWood, impactWood),
  [GameSurface.CARPET]: surface(footstepCarpet, impactSoft),
  [GameSurface.CONCRETE]: surface(footstepConcrete, impactConcrete),
  [GameSurface.GRASS]: surface(footstepGrass, impactSoft),
  [GameSurface.SNOW]: surface(footstepSnow, impactSnow),
  [GameSurface.METAL]: surface(footstepConcrete, impactMetal),
  [GameSurface.GLASS]: surface(footstepConcrete, impactGlass),
  [GameSurface.PLATE]: surface(footstepConcrete, impactPlate),
  [GameSurface.BELL]: surface(undefined, impactBell),
};

const fallback: GameSoundMap = {
  [GameSoundEvent.JUMP]: impactConcrete[0]!.src,
  [GameSoundEvent.FALL]: impactConcrete[1]!.src,
};

const pool = new Map<string, HTMLAudioElement[]>();

function acquire(src: string) {
  const bucket = pool.get(src);
  if (!bucket) {
    const audio = new Audio(src);
    pool.set(src, [audio]);
    return audio;
  }
  const idle = bucket.find((media) => media.paused || media.ended);
  if (idle) return idle;
  const clone = bucket[0]!.cloneNode() as HTMLAudioElement;
  bucket.push(clone);
  return clone;
}

const between = (range: number | [number, number] | undefined) =>
  range === undefined
    ? 1
    : typeof range === "number"
      ? range
      : range[0] + Math.random() * (range[1] - range[0]);

function play(variant: SoundVariant, payload: GameSoundPayload) {
  const audio = acquire(variant.src);
  const volume = variant.volume ?? 1;
  audio.currentTime = 0;
  audio.volume = Math.min(
    Math.max(
      payload.intensity === undefined ? volume : volume * payload.intensity,
      0,
    ),
    1,
  );
  audio.playbackRate = between(variant.playbackRate);
  audio.play().catch(() => {});
}

/** Footsteps and impacts that match the surface the player is on. */
export function createSurfaceSoundHandler(): GameSoundHandler {
  const fallbackHandler = createGameSoundHandler(fallback, { preload: false });
  return (event, payload) => {
    const sounds =
      library[payload.support?.surface ?? GameSurface.DEFAULT] ??
      library[GameSurface.DEFAULT];
    const choices = sounds?.[event];
    const choice = choices?.[Math.floor(Math.random() * choices.length)];
    if (choice) play(choice, payload);
    else fallbackHandler(event, payload);
  };
}
