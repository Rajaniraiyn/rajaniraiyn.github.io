import { cn } from "@site/cn";
import type { Logo as LogoSources } from "@/data/works";

/** A company logo from its 1x/2x sources, on a rounded tile so transparent logos read in both schemes. */
export function Logo(props: {
  sources: LogoSources;
  name: string;
  size: "sm" | "lg";
  priority?: boolean;
}) {
  const px = () => (props.size === "lg" ? 80 : 40);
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
        "shrink-0 bg-white object-contain ring-1 ring-border corner-squircle",
        props.size === "lg"
          ? "size-20 rounded-3xl p-2"
          : "size-10 rounded-xl p-1",
      )}
    />
  );
}
