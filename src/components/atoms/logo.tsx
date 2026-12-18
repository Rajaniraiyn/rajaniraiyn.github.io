import { cn } from "@site/cn";
import type { Logo as LogoSources } from "@/data/works";

/** A company logo as it is: square, rounded corners, no frame. */
export function Logo(props: {
  sources: LogoSources;
  name: string;
  size: "sm" | "lg";
  priority?: boolean;
}) {
  const px = () => (props.size === "lg" ? 80 : 44);
  return (
    <img
      src={props.sources[0]}
      srcset={`${props.sources[0]} 1x, ${props.sources[1]} 2x`}
      width={px()}
      height={px()}
      alt={`${props.name} logo`}
      decoding="async"
      loading={props.priority ? "eager" : "lazy"}
      fetchpriority={props.priority ? "high" : "auto"}
      class={cn(
        "shrink-0 object-contain corner-squircle",
        props.size === "lg"
          ? "size-20 rounded-3xl"
          : "mt-0.5 size-10 rounded-xl @sm:size-11",
      )}
    />
  );
}
