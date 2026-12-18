import { HydrationScript, isServer, NoHydration } from "@solidjs/web";
import type { ParentProps } from "solid-js";
import favicon from "./assets/favicon.svg?no-inline";
import { legacyHashPath } from "./lib/legacy-hash";
import { migrationScript, wallpaperCss } from "./lib/wallpaper";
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
              {/* Fixes the cascade layer order before any CSS. ui-sdk prepends its runtime styles to
                  <head>, after the last style whose id starts with "ui-sdk-": this one. Without it,
                  that injected `@layer ui-sdk` would come first and rank below the site's reset. */}
              <style id="ui-sdk-layer-order">
                {"@layer properties, reset, ui-sdk, theme, base, utilities;"}
              </style>
              <meta
                name="viewport"
                content="width=device-width, initial-scale=1, viewport-fit=cover"
              />
              <meta name="color-scheme" content="light dark" />
              <meta name="text-scale" content="scale" />
              <meta
                name="theme-color"
                media="(prefers-color-scheme: light)"
                content="#ffffff"
              />
              <meta
                name="theme-color"
                media="(prefers-color-scheme: dark)"
                content="#09090b"
              />
              {/* v3's hash routes (/#/work/@abacus) land on the new paths before anything renders. */}
              <script
                innerHTML={`var p=(${legacyHashPath})(location.hash,${JSON.stringify(import.meta.env.BASE_URL)});if(p)location.replace(p)`}
              />
              {/* The saved backdrop, before the first paint: older saved forms become the plain id
                  here, the preferences script in <body> puts it on <html>, and these rules
                  give each id its image. */}
              <script innerHTML={migrationScript} />
              <style id="wallpapers" innerHTML={wallpaperCss} />
              <link rel="icon" type="image/svg+xml" href={favicon} />
              <link
                rel="alternate"
                type="application/atom+xml"
                title={`Writing by ${site.author}`}
                href={`${import.meta.env.BASE_URL}writing/feed.xml`}
              />
              <meta name="author" content={site.author} />
              <meta property="og:site_name" content={site.name} />
              <meta property="og:locale" content="en_US" />
              <meta property="og:image" content={site.image} />
              <meta property="og:image:width" content="512" />
              <meta property="og:image:height" content="512" />
              <meta property="og:image:alt" content={site.imageAlt} />
              <meta name="twitter:card" content="summary" />
              <meta name="twitter:site" content={site.handle} />
              <meta name="twitter:creator" content={site.handle} />
              <meta name="twitter:image" content={site.image} />
              <title>{site.title}</title>
            </>
          )}
        </NoHydration>
        <HydrationScript />
      </head>
      <body class="min-h-dvh bg-background font-sans text-foreground antialiased">
        {props.children}
      </body>
    </html>
  );
}
