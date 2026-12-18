import { useBeforeLeave } from "@solidjs/router";
import { onCleanup, onSettled } from "solid-js";
import { pagePath } from "./meta";

/** Runs in-app navigations to another page, back/forward included, inside a view transition. */
export function useViewTransitions() {
  useBeforeLeave((event) => {
    if (
      event.defaultPrevented ||
      typeof event.to !== "string" ||
      pagePath(new URL(event.to, location.href).pathname) ===
        pagePath(location.pathname)
    )
      return;
    event.preventDefault();
    swap(() => event.retry(true));
  });
  // Back/forward: the router undoes a held step and replays it, so hold the step before it
  // sees it. A capture listener on window runs before the router's, and the router reads
  // history.state, not the event, so a replayed popstate carries the step through. Which page
  // is on screen is tracked here (`shown`, set after every swap): the location from
  // useLocation() in this hook didn't follow navigations, so back always looked like a no-op.
  let replaying = false;
  const listening = new AbortController();
  onCleanup(() => listening.abort());
  onSettled(() => {
    shown = pagePath(location.pathname);
    addEventListener(
      "popstate",
      (event) => {
        const next = pagePath(location.pathname);
        if (replaying || next === shown) return;
        event.stopImmediatePropagation();
        shown = next;
        swap(() => {
          replaying = true;
          dispatchEvent(
            new PopStateEvent("popstate", { state: history.state }),
          );
          replaying = false;
        });
      },
      { capture: true, signal: listening.signal },
    );
  });
}

/** The page on screen, as of the last swap (or the first render). */
let shown = "";

function swap(update: () => void) {
  const navigate = () =>
    new Promise<void>((done) => {
      update();
      onSettled(done);
    }).then(() => {
      shown = pagePath(location.pathname);
    });
  const animate =
    "startViewTransition" in document &&
    matchMedia("(prefers-reduced-motion: no-preference)").matches;
  if (!animate) {
    void navigate().then(refocus);
    return;
  }
  const transition = document.startViewTransition(navigate);
  // A newer navigation skips this one's animation: expected, not an error.
  transition.ready?.catch(() => {});
  transition.finished?.catch(() => {});
  void transition.updateCallbackDone.then(refocus);
}

// A link inside the old page is gone with it; move focus to the new page's heading.
function refocus() {
  const heading = document.querySelector<HTMLElement>("main h1");
  if (!heading || document.activeElement !== document.body) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
