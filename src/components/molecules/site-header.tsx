import { useLocation } from "@solidjs/router";
import { For, Show } from "solid-js";
import { pagePath } from "@/meta";
import type { Href } from "../atoms/link";
import { Portrait } from "../atoms/portrait";

export interface NavItem {
  readonly label: string;
  readonly href: Href;
}

const linkClass =
  "rounded-sm text-sm text-muted-foreground no-underline underline-offset-4 transition-colors hover:text-foreground data-active:font-medium data-active:text-foreground data-active:underline data-active:decoration-foreground";

export function SiteHeader(props: {
  brand: string;
  home: Href;
  links: readonly NavItem[];
}) {
  const location = useLocation();
  const isHome = () =>
    pagePath(location.pathname) === pagePath(String(props.home));

  return (
    <div class="sticky top-0 z-20 -mx-4 mb-6 px-4">
      <header class="site-header-bar relative flex h-14 items-center justify-between gap-4 bg-background/85 backdrop-blur-md">
        <div class="flex min-w-0 items-center">
          <Show when={!isHome()}>
            <a
              href={props.home}
              class="flex w-fit items-center gap-2 rounded-sm text-sm font-semibold tracking-tight text-foreground no-underline"
            >
              <Portrait variant="header" alt="" />
              <span class="vt-author w-fit">{props.brand}</span>
            </a>
          </Show>
        </div>
        <nav aria-label="Primary">
          <ul class="m-0 flex list-none items-center gap-5 p-0">
            <For each={props.links}>
              {(item) => (
                <li>
                  <a href={item.href} class={linkClass}>
                    {item.label}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </nav>
      </header>
    </div>
  );
}
