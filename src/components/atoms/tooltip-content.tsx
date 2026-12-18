import { TooltipContent } from "@ui-sdk/solid/tooltip";
import type { ComponentProps } from "solid-js";

/**
 * The site's tooltip surface: v3's popover card, scaling in from its anchor. Tooltips here only
 * describe what's under the pointer, so the card never takes the pointer itself and can't cover
 * the next target.
 */
export function TooltipCard<Payload>(
  props: Omit<ComponentProps<typeof TooltipContent<Payload>>, "class">,
) {
  return (
    <TooltipContent<Payload>
      sideOffset={6}
      collisionPadding={8}
      {...props}
      class="pointer-events-none z-50 w-fit max-w-xs origin-(--transform-origin) rounded-md border border-border bg-popover px-2 py-1 text-xs text-balance text-foreground shadow-md transition-[scale,opacity] duration-150 data-ending-style:scale-98 data-ending-style:opacity-0 data-instant:duration-0 data-starting-style:scale-98 data-starting-style:opacity-0"
    />
  );
}
