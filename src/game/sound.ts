// Kenney's footstep and impact packs (CC0), picked by the surface underfoot.
import type { SoundEvent } from "./engine";
import type { Surface } from "./platform";

const files = import.meta.glob<string>("../assets/audio/*.ogg", {
  eager: true,
  query: "?url",
  import: "default",
});

const takes = (name: string) =>
  [0, 1, 2, 3, 4].map(
    (take) => files[`../assets/audio/${name}_00${take}.ogg`]!,
  );

const STEPS: Record<Surface, string[]> = {
  wood: takes("footstep_wood"),
  carpet: takes("footstep_carpet"),
  concrete: takes("footstep_concrete"),
  metal: takes("footstep_concrete"),
  plate: takes("footstep_concrete"),
  grass: takes("footstep_grass"),
};
const LANDINGS: Record<Surface, string[]> = {
  wood: takes("impactWood_medium"),
  carpet: takes("impactSoft_medium"),
  concrete: takes("impactGeneric_light"),
  metal: takes("impactMetal_medium"),
  plate: takes("impactPlate_medium"),
  grass: takes("impactSoft_medium"),
};

const pool = new Map<string, HTMLAudioElement[]>();
function play(src: string, volume: number) {
  const voices = pool.get(src) ?? pool.set(src, []).get(src)!;
  let voice = voices.find((audio) => audio.paused || audio.ended);
  if (!voice) voices.push((voice = new Audio(src)));
  voice.currentTime = 0;
  voice.volume = Math.min(Math.max(volume, 0), 1);
  voice.playbackRate = 0.92 + Math.random() * 0.16;
  voice.play().catch(() => {});
}

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]!;

export function playSound(
  event: SoundEvent,
  surface: Surface,
  intensity: number,
) {
  if (event === "step") play(pick(STEPS[surface]), 0.5 * intensity);
  else if (event === "land") play(pick(LANDINGS[surface]), 0.65 * intensity);
  else play(pick(LANDINGS.concrete), 0.25);
}
