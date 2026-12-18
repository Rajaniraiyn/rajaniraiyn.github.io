// The page side of the platformer: attributes, no code. The engine (loaded only with ?game=true)
// finds every `[data-platform]` element itself, so marking one costs nothing when the game is off.

export type Surface =
  "wood" | "metal" | "carpet" | "concrete" | "plate" | "grass";

/** Fired on a platform (bubbling) when the player lands on it, and when the player leaves it. */
export const PLATFORM_ENTER = "platform-enter";
export const PLATFORM_LEAVE = "platform-leave";

/**
 * Marks an element as a platform the player can land on: `<h2 {...platform("wood")}>`.
 * `summit` marks the goal: reaching it the first time completes the game.
 */
export function platform(
  surface: Surface = "wood",
  options?: { summit?: boolean },
) {
  return options?.summit
    ? { "data-platform": surface, "data-summit": "" }
    : { "data-platform": surface };
}
