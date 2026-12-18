import type { JSX } from "@solidjs/web";
import type { Href } from "../atoms/link";
import { SectionHeading } from "./section-heading";

/**
 * A page section: heading, optional one-liner and "more" link, then its content on the same left
 * edge. Every section on every page spaces its parts the same way.
 */
export function Section(props: {
  id: string;
  title: string;
  description?: string | undefined;
  more?: { href: Href; label: string } | undefined;
  children: JSX.Element;
}) {
  return (
    <section aria-labelledby={props.id} class="scroll-mt-20 space-y-4">
      <SectionHeading
        id={props.id}
        title={props.title}
        description={props.description}
        more={props.more}
      />
      {props.children}
    </section>
  );
}

/** A labelled sub-list inside a section, such as "More experiments". */
export function SubSection(props: {
  title: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <div class="space-y-2">
      <h3 class="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {props.title}
      </h3>
      {props.children}
    </div>
  );
}
