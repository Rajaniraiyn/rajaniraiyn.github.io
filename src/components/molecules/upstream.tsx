import { NoHydration } from "@solidjs/web";
import { createUniqueId, lazy } from "solid-js";
import { WhenVisible } from "../atoms/when-visible";

const UpstreamMap = lazy(() => import("./upstream-map"), {
  export: "UpstreamMap",
});
// The first paint: the same lazy component, rendered on the server only (the async render waits
// for it). The ternary sits at module level, where the client build folds it away; inside JSX
// the compiler would wrap it in a memo and keep it.
const Prerendered = import.meta.env.SSR ? UpstreamMap : () => null;

/**
 * The upstream map, prerendered in its default state and swapped for the live one near the
 * viewport, so its code loads only when someone scrolls there. The static copy isn't hydrated
 * (that would pull the map into the entry chunk), so the live map removes it once it's on the page.
 */
export function Upstream() {
  const id = createUniqueId();
  return (
    <>
      <div id={id}>
        <NoHydration>
          <Prerendered />
        </NoHydration>
      </div>
      <WhenVisible>
        <UpstreamMap replaces={id} />
      </WhenVisible>
    </>
  );
}
