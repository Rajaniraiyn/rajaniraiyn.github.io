import { cn } from "@site/cn";
import { Button as Primitive } from "@ui-sdk/solid/button";
import { omit, type ComponentProps } from "solid-js";
import type { Href } from "./link";

export type ButtonProps = Omit<ComponentProps<typeof Primitive>, "class"> & {
  variant?: "solid" | "outline" | "ghost" | "destructive" | "overlay";
  size?: "md" | "lg" | "icon" | "icon-lg";
};

export function Button(props: ButtonProps) {
  return (
    <Primitive
      {...omit(props, "variant", "size")}
      class={cn(
        "box-border inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border",
        "text-sm font-medium whitespace-nowrap no-underline",
        "transition-[background-color,color,scale] active:scale-[0.98]",
        "aria-disabled:pointer-events-none aria-disabled:opacity-60 data-disabled:pointer-events-none data-disabled:opacity-60",
        props.size === "lg"
          ? "min-h-10 px-4"
          : props.size === "icon"
            ? "size-9"
            : props.size === "icon-lg"
              ? "size-12"
              : "min-h-8 px-3",
        props.variant === "solid"
          ? "border-primary bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
          : props.variant === "ghost"
            ? "border-transparent text-foreground hover:bg-accent"
            : props.variant === "destructive"
              ? "border-destructive bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90"
              : props.variant === "overlay"
                ? "rounded-full border-transparent bg-scrim text-scrim-foreground backdrop-blur-sm hover:bg-scrim-strong"
                : "border-border bg-background/95 text-foreground shadow-xs backdrop-blur-sm hover:bg-accent",
      )}
    />
  );
}

/** A Button that navigates: ui-sdk keeps it a real link (`href`, new tab, disabled state). */
export function ButtonLink(
  props: Omit<ButtonProps, "render"> & { href: Href },
) {
  return (
    <Button
      {...omit(props, "href")}
      // Omit `type`: ui-sdk's button defaults to `type="button"` during SSR before binding detects `<a>`.
      render={(part) => <a {...omit(part, "type")} href={props.href} />}
    />
  );
}
