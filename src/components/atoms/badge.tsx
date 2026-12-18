import { cn } from "@site/cn";
import type { JSX } from "@solidjs/web";

export function Badge(props: {
  variant?: "secondary" | "outline";
  children: JSX.Element;
}) {
  return (
    <span
      class={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-sm border px-1.5 text-[0.625rem] leading-4 font-normal whitespace-nowrap",
        props.variant === "outline"
          ? "border-border text-muted-foreground"
          : "border-transparent bg-secondary text-foreground",
      )}
    >
      {props.children}
    </span>
  );
}
