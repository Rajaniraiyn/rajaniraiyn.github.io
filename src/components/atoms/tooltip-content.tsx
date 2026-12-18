import { TooltipContent } from "@ui-sdk/solid/tooltip";
import type { ComponentProps } from "solid-js";

/** The site's tooltip surface: a small inverted card that scales in from its anchor. */
export function TooltipCard<Payload>(
  props: Omit<ComponentProps<typeof TooltipContent<Payload>>, "class">,
) {
  return (
    <TooltipContent<Payload>
      sideOffset={6}
      collisionPadding={8}
      {...props}
      class="z-50 max-w-64 origin-(--transform-origin) rounded-lg bg-foreground px-3 py-2 text-xs text-background shadow-lg transition-[scale,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-95 data-starting-style:opacity-0"
    />
  );
}
