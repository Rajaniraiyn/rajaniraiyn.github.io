import { createContext, onCleanup, useContext } from "solid-js";
import { GAME_PROGRESS_KEY, store } from "@/lib/stored";
import {
  GameElement,
  type GameElementRegistration,
  type GameNode,
} from "./types";

interface Engine {
  addElement(node: GameNode, config: GameElementRegistration): () => void;
}

export const SUMMIT_REACHED = "summit-reached";
export const SUMMIT_LEFT = "summit-left";

/**
 * What the page knows about the game before it loads: which elements are platforms.
 * The engine (a lazy chunk) attaches to it when the game starts and detaches when it stops.
 */
export function createGameHost() {
  const platforms = new Map<GameNode, GameElementRegistration>();
  const attached = new Map<GameNode, () => void>();
  let engine: Engine | undefined;

  return {
    /** `summit-reached` and `summit-left`, from the first highlight on the home page. */
    events: new EventTarget(),
    register(node: GameNode, config: GameElementRegistration) {
      platforms.set(node, config);
      if (engine) attached.set(node, engine.addElement(node, config));
      return () => {
        platforms.delete(node);
        attached.get(node)?.();
        attached.delete(node);
      };
    },
    attach(next: Engine) {
      engine = next;
      for (const [node, config] of platforms)
        attached.set(node, next.addElement(node, config));
      return () => {
        for (const detach of attached.values()) detach();
        attached.clear();
        engine = undefined;
      };
    },
  };
}

export type GameHost = ReturnType<typeof createGameHost>;

/** Optional: without a host (tests, other renderers) platforms are plain elements. */
export const GameHostContext = createContext<GameHost | null>(null);

export type PlatformOptions = Omit<GameElementRegistration, "type">;

/**
 * Makes an element a platform the player can stand on: `ref={platform({ surface: "wood" })}`.
 * Only top edges collide unless `collisionSides` says otherwise.
 */
export function platform(options: PlatformOptions = {}) {
  const host = useContext(GameHostContext);
  let unregister: (() => void) | undefined;
  onCleanup(() => unregister?.());
  return (node: GameNode) => {
    unregister?.();
    unregister = host?.register(node, {
      type: GameElement.PLATFORM,
      ...options,
    });
  };
}

/** The first highlight on the home page is the summit: reaching it the first time wins. */
export function summitEvents(host: GameHost | null, completed: () => boolean) {
  return {
    onPlayerEnter() {
      if (completed()) return;
      store(GAME_PROGRESS_KEY, true);
      host?.events.dispatchEvent(new Event(SUMMIT_REACHED));
    },
    onPlayerLeave() {
      host?.events.dispatchEvent(new Event(SUMMIT_LEFT));
    },
  };
}
