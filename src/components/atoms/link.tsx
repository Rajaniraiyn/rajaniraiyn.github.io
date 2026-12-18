import type { JSX } from "@solidjs/web";

type Anchor = JSX.AnchorHTMLAttributes<HTMLAnchorElement>;
/** A string or one of the router's typed `paths` nodes. */
export type Href = NonNullable<Anchor["href"]>;

export type LinkProps = Omit<Anchor, "class" | "href"> & { href: Href };

export function Link(props: LinkProps) {
  return (
    <a
      {...props}
      class="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
    />
  );
}
