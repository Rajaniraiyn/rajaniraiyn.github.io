import type { JSX } from "@solidjs/web";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/solid/dialog";
import { Icon, type IconName } from "../atoms/icon";

/** A centered card dialog with an icon, a pixel-font title and a description. A sheet-like card on phones. */
export function Modal(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon: IconName;
  title: string;
  description: string;
  children?: JSX.Element;
}) {
  return (
    <Dialog open={props.open} onOpenChange={(open) => props.onOpenChange(open)}>
      <DialogBackdrop class="fixed inset-0 z-[110] bg-black/30 backdrop-blur-sm transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <DialogContent class="fixed inset-x-0 bottom-0 z-[110] mx-auto grid w-full max-w-md gap-5 rounded-t-3xl border border-border bg-popover p-6 text-foreground shadow-xl transition-[opacity,translate,scale] duration-200 ease-out corner-squircle data-ending-style:translate-y-4 data-ending-style:opacity-0 data-starting-style:translate-y-4 data-starting-style:opacity-0 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 sm:rounded-3xl sm:data-ending-style:translate-y-[-48%] sm:data-starting-style:translate-y-[-48%] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <header class="grid justify-items-center gap-3 text-center">
          <span class="grid size-11 place-items-center rounded-full bg-muted">
            <Icon name={props.icon} class="size-5" />
          </span>
          <DialogTitle class="font-pixel text-2xl font-bold">
            {props.title}
          </DialogTitle>
          <DialogDescription class="text-sm leading-relaxed text-muted-foreground">
            {props.description}
          </DialogDescription>
        </header>
        {props.children}
      </DialogContent>
    </Dialog>
  );
}
