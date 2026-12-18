import type { JSX } from "@solidjs/web";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/solid/dialog";
import { Icon, type IconName } from "../atoms/icon";

/** A dialog in ui-sdk's default styles, with an icon over the title. */
export function Modal(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs once it has finished opening or closing, animation included. */
  onOpenChangeComplete?: (open: boolean) => void;
  icon: IconName;
  title: string;
  description: string;
  children?: JSX.Element;
}) {
  return (
    <Dialog
      open={props.open}
      onOpenChange={(open) => props.onOpenChange(open)}
      onOpenChangeComplete={(open) => props.onOpenChangeComplete?.(open)}
    >
      <DialogBackdrop />
      <DialogContent>
        <Icon name={props.icon} class="size-6" />
        <DialogTitle class="font-pixel text-xl">{props.title}</DialogTitle>
        <DialogDescription>{props.description}</DialogDescription>
        {props.children}
      </DialogContent>
    </Dialog>
  );
}
