import { afterEach } from "bun:test";
import { render, type JSX } from "@solidjs/web";

const mounted = new Set<() => void>();
afterEach(() => {
  for (const unmount of mounted) unmount();
  mounted.clear();
});

/** Renders into a fresh element, removed after the test. */
export function mount(view: () => JSX.Element) {
  const page = document.body.appendChild(document.createElement("div"));
  const dispose = render(view, page);
  mounted.add(() => (dispose(), page.remove()));
  return page;
}
