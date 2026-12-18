import { HydrationScript, isServer, NoHydration } from "@solidjs/web";
import type { ParentProps } from "solid-js";
import favicon from "./assets/favicon.svg?no-inline";
import { site } from "./site";

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        {/* Server-only HTML: `isServer` is a build-time constant, so none of this ships to the client. */}
        <NoHydration>
          {isServer && (
            <>
              <meta charset="utf-8" />
              <meta
                name="viewport"
                content="width=device-width, initial-scale=1"
              />
              <meta name="color-scheme" content="light dark" />
              <meta name="text-scale" content="scale" />
              <link rel="icon" type="image/svg+xml" href={favicon} />
              <meta name="author" content={site.author} />
              <meta property="og:site_name" content={site.name} />
              <meta property="og:image" content={site.image} />
              <meta property="og:image:width" content="512" />
              <meta property="og:image:height" content="512" />
              <meta property="og:image:alt" content={site.imageAlt} />
              <meta name="twitter:card" content="summary" />
              <meta
                name="twitter:site"
                content={
                  site.profiles.find((profile) => profile.handle)?.handle
                }
              />
              <title>{site.name}</title>
            </>
          )}
        </NoHydration>
        <HydrationScript />
      </head>
      <body class="mx-auto max-w-2xl bg-background px-4 pt-0 pb-12 font-sans text-foreground">
        {props.children}
      </body>
    </html>
  );
}
