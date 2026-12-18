import type { JSX } from "@solidjs/web";
import { createSignal, onSettled, Show } from "solid-js";

/**
 * Renders its children only once it nears the viewport, so their code and work wait until someone
 * scrolls there. Until then it shows `fallback` (prerendered, like a static version of the same
 * thing) or keeps `height` free to avoid a layout shift.
 */
export function WhenVisible(props: {
  height?: string;
  fallback?: JSX.Element;
  children: JSX.Element;
}) {
  const [visible, setVisible] = createSignal(false);
  let box: HTMLDivElement | undefined;
  onSettled(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    if (box) observer.observe(box);
    return () => observer.disconnect();
  });
  return (
    <div
      ref={box}
      style={props.height ? { "min-height": props.height } : undefined}
    >
      <Show when={visible()} fallback={props.fallback}>
        {props.children}
      </Show>
    </div>
  );
}
