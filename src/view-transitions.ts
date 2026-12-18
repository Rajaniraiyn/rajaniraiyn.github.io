import { useBeforeLeave, useLocation } from "@solidjs/router";
import { onCleanup, onSettled } from "solid-js";
import { pagePath } from "./meta";

/** Runs in-app navigations to another page, back/forward included, inside a view transition. */
export function useViewTransitions() {
  const current = useLocation();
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
  // Component-level setup/teardown via `onSettled` (never runs on the server).
  // The router undoes a held back/forward and replays it, so hold the step before it sees it:
  // capture listeners on window run first, and the router reads history.state, not the event.
  const listening = new AbortController();
  onCleanup(() => listening.abort());
  onSettled(() => {
    let replaying = false;
    addEventListener(
      "popstate",
      (event) => {
        if (
          replaying ||
          pagePath(location.pathname) === pagePath(current.pathname)
        )
          return;
        event.stopImmediatePropagation();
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

function swap(update: () => void) {
  const navigate = () =>
    new Promise<void>((done) => {
      update();
      onSettled(done);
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
