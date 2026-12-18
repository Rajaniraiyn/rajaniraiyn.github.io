import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { brandIcon, type BrandIcon as Name } from "@/data/icons";

/** A brand logo from its static SVG file. Decorative unless given `alt`. */
export function BrandIcon(
  props: Omit<JSX.ImgHTMLAttributes<HTMLImageElement>, "src"> & {
    name: Name;
    size: number;
  },
) {
  return (
    <img
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      {...omit(props, "name", "size")}
      src={brandIcon(props.name)}
      width={props.size}
      height={props.size}
    />
  );
}
