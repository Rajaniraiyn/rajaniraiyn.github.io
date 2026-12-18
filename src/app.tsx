import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation, useRouteMatches } from "@solidjs/router";
import { Loading, onSettled, Show } from "solid-js";
import { SiteFooter } from "./components/molecules/site-footer";
import { SiteHeader } from "./components/molecules/site-header";
import { useGameRequested } from "./lib/game-requested";
import { Preferences } from "@ui-sdk/solid/preferences";
import { wallpaperPreference } from "./lib/wallpaper";
import { markdownPath, ogImagePath, pagePath } from "./meta";
import { Router, paths } from "./router";
import { site } from "./site";
import { useViewTransitions } from "./view-transitions";
import "./styles.css";

function RouteHead() {
  const matches = useRouteMatches();
  const location = useLocation();
  const info = () => matches().at(-1)?.route.info;
  const pageTitle = () => info()?.title ?? site.title;
  const title = () =>
    info()?.title ? `${pageTitle()} · ${site.name}` : site.title;
  const indexed = () => !(info() && "noindex" in info()! && info()!.noindex);
  const isPost = () =>
    Boolean(info() && "date" in info()! && typeof info()!.date === "string");
  const description = () => info()?.description ?? site.description;
  const url = () => new URL(pagePath(location.pathname), site.url).href;
  const ogImage = () => new URL(ogImagePath(location.pathname), site.url).href;
  return (
    <>
      <Title>{title()}</Title>
      <Meta name="description" content={description()} />
      <Meta property="og:title" content={pageTitle()} />
      <Meta property="og:description" content={description()} />
      <Meta name="twitter:title" content={pageTitle()} />
      <Meta name="twitter:description" content={description()} />
      <Meta property="og:type" content={isPost() ? "article" : "profile"} />
      <Show
        when={indexed()}
        fallback={<Meta name="robots" content="noindex" />}
      >
        <Link key="canonical" rel="canonical" href={url()} />
        <Meta property="og:url" content={url()} />
        {/* Each indexed page's own card, 1200x630, generated at build. */}
        <Meta property="og:image" content={ogImage()} />
        <Meta property="og:image:width" content="1200" />
        <Meta property="og:image:height" content="630" />
        <Meta property="og:image:alt" content={pageTitle()} />
        <Meta name="twitter:card" content="summary_large_image" />
        <Meta name="twitter:image" content={ogImage()} />
        <Link
          key="alternate-md"
          rel="alternate"
          type="text/markdown"
          href={markdownPath(location.pathname)}
        />
      </Show>
    </>
  );
}

/**
 * A saved wallpaper, faint and pixelated behind the whole page. Painted by CSS from the
 * `data-wallpaper` attribute (src/lib/wallpaper.ts), so it's there from the first frame.
 */
function Backdrop() {
  return (
    <div
      aria-hidden="true"
      class="pointer-events-none fixed inset-0 -z-10 hidden bg-(image:--wallpaper) bg-cover bg-center opacity-25 [view-transition-name:backdrop] [image-rendering:pixelated] with-wallpaper:block"
    />
  );
}

export default function App() {
  return (
    <Router>
      {(route) => {
        useViewTransitions();
        const location = useLocation();
        const gameRequested = useGameRequested();
        const isHome = () => pagePath(location.pathname) === paths();
        onSettled(() => {
          // Mood swings in the tab title: nothing to do with the first paint, so loaded when idle.
          // Safari has no requestIdleCallback: a short timeout stands in.
          let stop: (() => void) | undefined;
          let cancelled = false;
          const load = () =>
            import("./lib/tab-moods").then((moods) => {
              if (!cancelled) stop = moods.startTabMoods();
            });
          const idle =
            "requestIdleCallback" in window
              ? requestIdleCallback(load)
              : setTimeout(load, 1500);
          return () => {
            cancelled = true;
            if ("cancelIdleCallback" in window) cancelIdleCallback(idle);
            else clearTimeout(idle);
            stop?.();
          };
        });
        return (
          <>
            <RouteHead />
            <Preferences preferences={[wallpaperPreference]} />
            <Backdrop />
            <a
              href="#content"
              class="sr-only z-50 rounded-md bg-background px-3 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:outline-2 focus:outline-ring"
            >
              Skip to content
            </a>
            <SiteHeader home={paths()} isHome={isHome()} />
            <div
              id="content"
              tabindex="-1"
              class="mx-auto max-w-3xl scroll-mt-24 px-3 pt-4 pb-16 outline-none"
            >
              <Loading>{route.children}</Loading>
            </div>
            <SiteFooter
              author={site.author}
              playHref={paths({ game: "true" })}
              backdropsHref={paths["wall-of-papers"]()}
              writingHref={paths.writing()}
              gameActive={gameRequested()}
            />
          </>
        );
      }}
    </Router>
  );
}
