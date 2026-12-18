import { useLocation } from "@solidjs/router";
import { pagePath } from "@/meta";
import { paths } from "@/router";
import { createHydrated } from "./hydrated";

/**
 * Whether the platformer is asked for: `?game=true` on the home page, read only once hydrated,
 * since the prerendered page never has it. The footer's button and the home page's lazy game
 * both read this one signal.
 */
export function useGameRequested() {
  const location = useLocation();
  const hydrated = createHydrated();
  return () =>
    hydrated() &&
    pagePath(location.pathname) === paths() &&
    location.query.game === "true";
}
