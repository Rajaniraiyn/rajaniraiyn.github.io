import { For } from "solid-js";
import { site } from "@/site";
import { Link } from "../atoms/link";

export function SiteFooter() {
  return (
    <footer class="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground">
      <span>
        {site.author} · {site.location}
      </span>
      <ul class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
        <li>
          <Link href={`mailto:${site.email}`}>Email</Link>
        </li>
        <For each={site.profiles}>
          {(profile) => (
            <li>
              <Link href={profile.url} rel="me">
                {profile.name}
              </Link>
            </li>
          )}
        </For>
      </ul>
    </footer>
  );
}
