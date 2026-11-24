import type { RouteSectionProps } from "@solidjs/router";

export default function PostLayout(props: RouteSectionProps) {
  return (
    <main>
      <article>{props.children}</article>
    </main>
  );
}
