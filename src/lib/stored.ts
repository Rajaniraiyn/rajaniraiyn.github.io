import { createSignal, onSettled } from "solid-js";

const CHANGE = "stored-change";

const read = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
};

/** Writes a value every `createStored` signal for `key` picks up, in this tab and others. */
export function store<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
  dispatchEvent(new CustomEvent(CHANGE, { detail: key }));
}

/**
 * A `localStorage` value as a signal. It starts at `fallback`, as the prerendered HTML does,
 * and picks up the stored value once hydrated, so the two never disagree.
 */
export function createStored<T>(key: string, fallback: T) {
  // A function value would read as a derived signal: stored values are JSON, never functions.
  const [value, setValue] = createSignal<T>(fallback as Exclude<T, Function>);
  onSettled(() => {
    const sync = () => setValue(() => read(key, fallback));
    sync();
    const listening = new AbortController();
    addEventListener(
      "storage",
      (event) => event.key === key && sync(),
      listening,
    );
    addEventListener(
      CHANGE,
      (event) => (event as CustomEvent<string>).detail === key && sync(),
      listening,
    );
    return () => listening.abort();
  });
  return [value, (next: T) => store(key, next)] as const;
}

export const FAVORITE_WALLPAPER_KEY = "favorite-wallpaper";
export const GAME_PROGRESS_KEY = "game-progress";
export const GAME_SOUND_KEY = "game-sound";
export const GAME_MUSIC_KEY = "game-music";
