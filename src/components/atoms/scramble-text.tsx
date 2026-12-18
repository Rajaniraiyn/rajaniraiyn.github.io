import { createEffect, createSignal, onSettled } from "solid-js";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DURATION = 800;

/**
 * Text that resolves from random letters, left to right, whenever it changes and on hover.
 * The server and the first client render show the text itself; screen readers only ever get it.
 */
export function ScrambleText(props: { text: string }) {
  const [shown, setShown] = createSignal<string | undefined>(undefined);
  let frame = 0;

  const scramble = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(frame);
    const text = props.text;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / DURATION, 1);
      const settled = Math.floor(progress * text.length);
      setShown(
        progress < 1
          ? [...text]
              .map((char, index) =>
                char === " " || index <= settled
                  ? char
                  : LETTERS[Math.floor(Math.random() * LETTERS.length)],
              )
              .join("")
          : undefined,
      );
      frame = progress < 1 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  };

  createEffect(
    () => props.text,
    () => scramble(),
    { defer: true },
  );
  onSettled(() => {
    scramble();
    return () => cancelAnimationFrame(frame);
  });

  return (
    <span
      onPointerEnter={() => {
        if (!frame) scramble();
      }}
      class="inline-block"
    >
      <span aria-hidden="true">{shown() ?? props.text}</span>
      <span class="sr-only">{props.text}</span>
    </span>
  );
}
