import type { JSX } from "@solidjs/web";

export function Kbd(props: { children: JSX.Element }) {
  return (
    <kbd class="inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-muted px-1 font-sans text-xs font-medium text-muted-foreground select-none">
      {props.children}
    </kbd>
  );
}
