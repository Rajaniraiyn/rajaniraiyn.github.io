import { cn } from "@site/cn";
import portrait1x from "@/assets/portrait-160.avif?no-inline";
import portrait2x from "@/assets/portrait-320.avif?no-inline";
import portrait3x from "@/assets/portrait-480.avif?no-inline";

export function Portrait(props: { variant: "hero" | "header"; alt: string }) {
  return (
    <img
      src={props.variant === "hero" ? portrait2x : portrait1x}
      srcset={
        props.variant === "hero"
          ? `${portrait1x} 1x, ${portrait2x} 2x, ${portrait3x} 3x`
          : `${portrait1x} 1x, ${portrait2x} 2x`
      }
      width={props.variant === "hero" ? 80 : 24}
      height={props.variant === "hero" ? 80 : 24}
      alt={props.alt}
      fetchpriority={props.variant === "hero" ? "high" : undefined}
      class={cn(
        "vt-avatar box-border block shrink-0 rounded-full border border-border object-cover",
        props.variant === "hero" ? "size-20" : "size-6",
      )}
    />
  );
}
