import { cn } from "@site/cn";
import { Button as Primitive } from "@ui-sdk/solid/button";
import { omit, type ComponentProps } from "solid-js";
import type { Href } from "./link";

export type ButtonProps = Omit<ComponentProps<typeof Primitive>, "class"> & {
  variant?: "solid" | "outline" | "ghost";
};

export function Button(props: ButtonProps) {
  return (
    <Primitive
      {...omit(props, "variant")}
      class={cn(
        "box-border inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-4",
        "text-sm font-medium whitespace-nowrap no-underline",
        "transition-colors",
        "aria-disabled:pointer-events-none aria-disabled:opacity-50",
        props.variant === "solid"
          ? "bg-primary text-primary-foreground hover:bg-primary/90"
          : props.variant === "ghost"
            ? "text-foreground hover:bg-muted"
            : "border border-border bg-background text-foreground shadow-xs hover:bg-muted",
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
