import { For, Show } from "solid-js";
import type { SocialLink } from "@/data/connect";
import { platform } from "@/game/host";
import { BrandIcon } from "../atoms/brand-icon";
import { Icon } from "../atoms/icon";

/** Drawn inline so it follows the text color, unlike the other brand logos. */
function XLogo() {
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" class="size-5 fill-current">
      <path d="M321.8 373.1h36.6L190 137.5H153.4ZM391 389.9H310.6L237 285.1 144.8 389.9H121L226.4 270 121 120h80.4l69.7 99.2L358.4 120h23.8L281.7 234.3Z" />
    </svg>
  );
}

export function Connect(props: {
  links: readonly SocialLink[];
  email: string;
}) {
  return (
    <div class="space-y-3">
      <ul class="grid gap-2 @lg:grid-cols-2">
        <For each={props.links}>
          {(link) => (
            <li ref={platform({ surface: "wood" })} class="grid">
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer me"
                class="group flex items-start gap-3 rounded-2xl border border-border p-3 transition-colors corner-squircle hover:bg-accent"
              >
                <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
                  <Show
                    when={link.icon !== "x" && link.icon}
                    fallback={<XLogo />}
                  >
                    {(icon) => (
                      <BrandIcon name={icon()} size={20} class="size-5" />
                    )}
                  </Show>
                </span>
                <span class="min-w-0 flex-1 space-y-0.5">
                  <span class="flex items-center gap-1 text-sm font-semibold">
                    {link.name}
                    <Icon
                      name="arrow-up-right"
                      class="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </span>
                  <span class="block text-xs leading-relaxed text-muted-foreground">
                    {link.description}
                  </span>
                </span>
              </a>
            </li>
          )}
        </For>
      </ul>
      <p
        ref={platform({ surface: "wood" })}
        class="px-2 text-xs text-muted-foreground"
      >
        Email:{" "}
        <a
          href={`mailto:${props.email}`}
          class="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        >
          {props.email}
        </a>
      </p>
    </div>
  );
}
