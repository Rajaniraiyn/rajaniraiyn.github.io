import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

export type IconName =
  | "chevron-down"
  | "arrow-up-right"
  | "star"
  | "git-pull-request"
  | "sparkles"
  | "arrow-left";

const paths: Record<IconName, string> = {
  "chevron-down": "M4 6l4 4 4-4",
  "arrow-up-right": "M5 11L11 5M6 5h5v5",
  star: "M8 2.2l1.75 3.55 3.92.57-2.84 2.77.67 3.9L8 11.15l-3.5 1.84.67-3.9L2.33 6.32l3.92-.57L8 2.2z",
  "git-pull-request":
    "M5 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm0 0V14M11 14a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm0-3V6.5a2 2 0 0 0-2-2H8m1.5-2L8 4.5 9.5 6",
  sparkles:
    "M8 2l1.2 3.3L12.5 6.5 9.2 7.7 8 11l-1.2-3.3L3.5 6.5l3.3-1.2L8 2ZM12.5 10.5l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5.5-1.3Z",
  "arrow-left": "M10.5 3.5L6 8l4.5 4.5M6 8h7",
};

export interface IconProps extends JSX.SvgSVGAttributes<SVGSVGElement> {
  readonly name: IconName;
}

export function Icon(props: IconProps) {
  const svgProps = omit(props, "name");
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      {...svgProps}
    >
      <path d={paths[props.name]} />
    </svg>
  );
}
