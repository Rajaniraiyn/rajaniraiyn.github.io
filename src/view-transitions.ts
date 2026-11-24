import { useBeforeLeave, useLocation } from "@solidjs/router";
import { isServer } from "@solidjs/web";
import { onCleanup, onSettled } from "solid-js";

/** Runs in-app navigations to another page, back/forward included, inside a view transition. */
export function useViewTransitions() {
  const current = useLocation();
  useBeforeLeave((event) => {
    if (
      event.defaultPrevented ||
      typeof event.to !== "string" ||
      new URL(event.to, location.href).pathname === location.pathname
    )
      return;
    event.preventDefault();
    swap(() => event.retry(true));
  });
  if (isServer) return;
  // The router undoes a held back/forward and replays it, so hold the step before it sees it:
  // capture listeners on window run first, and the router reads history.state, not the event.
  const listening = new AbortController();
  let replaying = false;
  addEventListener(
    "popstate",
    (event) => {
      if (replaying || location.pathname === current.pathname) return;
      event.stopImmediatePropagation();
      swap(() => {
        replaying = true;
        dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
        replaying = false;
      });
    },
    { capture: true, signal: listening.signal },
  );
  onCleanup(() => listening.abort());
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
  void (
    animate
      ? document.startViewTransition(navigate).updateCallbackDone
      : navigate()
  ).then(refocus);
}

// A link inside the old page is gone with it; move focus to the new page's heading.
function refocus() {
  const heading = document.querySelector<HTMLElement>("main h1");
  if (!heading || document.activeElement !== document.body) return;
  heading.tabIndex = -1;
  heading.focus();
}
