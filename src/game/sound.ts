// The game's sound, mixed with Web Audio: Kenney's footstep and impact packs (CC0) picked by the
// surface underfoot, a synthesized hop for jumps and a short chime at the summit. Everything runs
// through one gain and a gentle compressor, so steps, landings and music sit at a steady level.
// The context starts on the click that starts the game (browsers need a gesture for audio).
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

let context: AudioContext | undefined;
let output: AudioNode | undefined;
const buffers = new Map<string, Promise<AudioBuffer | undefined>>();

const load = (src: string) => {
  if (!context) return Promise.resolve(undefined);
  let buffer = buffers.get(src);
  if (!buffer) {
    const audio = context;
    buffer = fetch(src)
      .then((response) => response.arrayBuffer())
      .then((data) => audio.decodeAudioData(data))
      .catch(() => undefined);
    buffers.set(src, buffer);
  }
  return buffer;
};

/** Starts audio from a user gesture and decodes every sample ahead of the first step. */
export function startAudio() {
  if (!context) {
    context = new AudioContext();
    const master = new GainNode(context, { gain: 0.8 });
    const limiter = new DynamicsCompressorNode(context, {
      threshold: -18,
      knee: 12,
      ratio: 4,
      attack: 0.003,
      release: 0.15,
    });
    master.connect(limiter).connect(context.destination);
    output = master;
    for (const src of [
      ...Object.values(STEPS),
      ...Object.values(LANDINGS),
    ].flat())
      void load(src);
  }
  void context.resume();
}

export function stopAudio() {
  void context?.close();
  context = output = undefined;
  buffers.clear();
}

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]!;
let foot = 1;

/** A sample with a little pitch spread, optionally muffled (soft landings) and panned. */
async function sample(
  src: string,
  gain: number,
  options: { cutoff?: number; pan?: number } = {},
) {
  const buffer = await load(src);
  if (!context || !output || !buffer) return;
  const source = new AudioBufferSourceNode(context, {
    buffer,
    playbackRate: 0.94 + Math.random() * 0.12,
  });
  let chain: AudioNode = source;
  if (options.cutoff)
    chain = chain.connect(
      new BiquadFilterNode(context, {
        type: "lowpass",
        frequency: options.cutoff,
      }),
    );
  if (options.pan)
    chain = chain.connect(new StereoPannerNode(context, { pan: options.pan }));
  chain.connect(new GainNode(context, { gain })).connect(output);
  source.start();
}

/** A soft rising hop: a triangle wave sweeping up an octave in a tenth of a second. */
function hop(air: boolean) {
  if (!context || !output) return;
  const now = context.currentTime;
  const base = air ? 380 : 280;
  const tone = new OscillatorNode(context, {
    type: "triangle",
    frequency: base,
  });
  tone.frequency.exponentialRampToValueAtTime(base * 2, now + 0.11);
  const envelope = new GainNode(context, { gain: 0 });
  envelope.gain.linearRampToValueAtTime(0.09, now + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  tone.connect(envelope).connect(output);
  tone.start(now);
  tone.stop(now + 0.18);
}

export function playSound(
  event: SoundEvent,
  surface: Surface,
  intensity: number,
) {
  if (!context) return;
  if (event === "step") {
    foot = -foot;
    void sample(pick(STEPS[surface]), 0.32 * intensity, { pan: foot * 0.12 });
  } else if (event === "land") {
    // Harder landings are louder and brighter; a short drop is a muffled thud.
    void sample(pick(LANDINGS[surface]), 0.18 + 0.4 * intensity, {
      cutoff: 900 + 7000 * intensity,
    });
  } else hop(intensity < 0.5);
}

/** The summit: a rising major arpeggio with a soft echo. */
export function playSummit() {
  if (!context || !output) return;
  const now = context.currentTime;
  const echo = new DelayNode(context, { delayTime: 0.18 });
  const feedback = new GainNode(context, { gain: 0.3 });
  echo.connect(feedback).connect(echo);
  echo.connect(new GainNode(context, { gain: 0.5 })).connect(output);
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    const start = now + index * 0.09;
    const tone = new OscillatorNode(context!, { type: "triangle", frequency });
    const envelope = new GainNode(context!, { gain: 0 });
    envelope.gain.linearRampToValueAtTime(0.1, start + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);
    tone.connect(envelope);
    envelope.connect(output!);
    envelope.connect(echo);
    tone.start(start);
    tone.stop(start + 0.65);
  });
}
