import { For } from "solid-js";
import portrait1x from "@/assets/portrait-160.avif?no-inline";
import portrait2x from "@/assets/portrait-320.avif?no-inline";
import portrait3x from "@/assets/portrait-480.avif?no-inline";
import { Link } from "@/components/atoms/link";
import { site } from "@/site";

export const route = { info: { title: site.author } };

// schema.org ProfilePage: what search engines read to tie this page to the person and their profiles.
const profilePage = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: site.author,
    url: site.url.href,
    image: site.image,
    description: site.description,
    sameAs: site.profiles.map((profile) => profile.url),
  },
};

export default function Home() {
  return (
    <main class="flex flex-col gap-6">
      <script
        type="application/ld+json"
        // `<` escaped so the JSON can't close the script element.
        innerHTML={JSON.stringify(profilePage).replaceAll("<", "\\u003c")}
      />
      <img
        src={portrait2x}
        srcset={`${portrait1x} 1x, ${portrait2x} 2x, ${portrait3x} 3x`}
        width="160"
        height="160"
        alt={site.imageAlt}
        fetchpriority="high"
        class="size-40 rounded-full"
      />
      <div class="flex flex-col gap-2">
        <h1 class="m-0 text-3xl font-semibold tracking-tight">{site.author}</h1>
        <p class="m-0 text-muted-foreground">{site.description}</p>
      </div>
      <ul class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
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
    </main>
  );
}
