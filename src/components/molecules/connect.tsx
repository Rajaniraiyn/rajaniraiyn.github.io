import { For, Show } from "solid-js";
import type { SocialLink } from "@/data/connect";
import { platform } from "@/game/platform";
import { BrandIcon } from "../atoms/brand-icon";

/** Drawn inline so it follows the text color, unlike the other brand logos. */
function XLogo() {
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" class="size-6 fill-current">
      <path d="M321.8 373.1h36.6L190 137.5H153.4ZM391 389.9H310.6L237 285.1 144.8 389.9H121L226.4 270 121 120h80.4l69.7 99.2L358.4 120h23.8L281.7 234.3Z" />
    </svg>
  );
}

export function Connect(props: {
  links: readonly SocialLink[];
  email: string;
}) {
  return (
    <div class="space-y-4">
      <ul class="grid gap-x-6 rounded-xl border border-border bg-card px-3 py-1.5 shadow-xs @2xl:grid-cols-2 @2xl:px-6 @2xl:py-3">
        <For each={props.links}>
          {(link) => (
            <li class="border-b border-dashed border-border last:border-b-0 @2xl:nth-last-2:odd:border-b-0">
              <a
                {...platform("wood")}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer me"
                class="grid grid-cols-[auto_1fr] items-center gap-3 rounded-xl p-3 transition-colors hover:bg-accent"
              >
                <span class="grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-muted">
                  <Show
                    when={link.icon !== "x" && link.icon}
                    fallback={<XLogo />}
                  >
                    {(icon) => (
                      <BrandIcon name={icon()} size={24} class="size-6" />
                    )}
                  </Show>
                </span>
                <span class="min-w-0 space-y-0.5">
                  <span class="block text-sm font-medium">{link.name}</span>
                  <span class="line-clamp-2 text-xs leading-snug text-muted-foreground">
                    {link.description}
                  </span>
                </span>
              </a>
            </li>
          )}
        </For>
      </ul>
      <p
        {...platform("wood")}
        class="mx-auto w-fit text-center text-sm text-muted-foreground"
      >
        Email:{" "}
        <a
          href={`mailto:${props.email}`}
          class="font-semibold text-foreground hover:underline"
        >
          {props.email}
        </a>
      </p>
    </div>
  );
}
