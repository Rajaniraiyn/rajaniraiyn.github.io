import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { Icon, type IconName } from "./icon";
import type { Href } from "./link";

/** The small outlined link: back to home, play the game, open the backdrops. */
export function PillLink(
  props: Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "class" | "href"> & {
    href: Href;
    icon: IconName;
  },
) {
  return (
    <a
      {...omit(props, "icon", "children")}
      class="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      <Icon name={props.icon} class="size-3.5" />
      <span>{props.children}</span>
    </a>
  );
}
