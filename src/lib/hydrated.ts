import { createSignal, onSettled } from "solid-js";

/**
 * False on the server and for the first client render, true right after. Gate anything that
 * depends on the URL's query (prerendered pages never have one) behind it, so hydration matches.
 */
export function createHydrated() {
  const [hydrated, setHydrated] = createSignal(false);
  onSettled(() => {
    setHydrated(true);
  });
  return hydrated;
}
