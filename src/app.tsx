import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation, useRouteMatches } from "@solidjs/router";
import { Loading, onSettled, Show } from "solid-js";
import { SiteFooter } from "./components/molecules/site-footer";
import { SiteHeader } from "./components/molecules/site-header";
import { findWallpaper } from "./data/wallpapers";
import { createGameHost, GameHostContext } from "./game/host";
import { createHydrated } from "./lib/hydrated";
import { createStored, FAVORITE_WALLPAPER_KEY } from "./lib/stored";
import { markdownPath, pagePath } from "./meta";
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

/** A saved wallpaper, faint and pixelated behind the whole page. */
function Backdrop(props: { src: string | undefined }) {
  return (
    <Show when={props.src}>
      {(src) => (
        <div
          aria-hidden="true"
          class="pointer-events-none fixed inset-0 -z-10 bg-cover bg-center opacity-25 [image-rendering:pixelated]"
          style={{ "background-image": `url(${src()})` }}
        />
      )}
    </Show>
  );
}

export default function App() {
  const host = createGameHost();
  return (
    <GameHostContext value={host}>
      <Router>
        {(route) => {
          useViewTransitions();
          const location = useLocation();
          const [saved] = createStored<string | null>(
            FAVORITE_WALLPAPER_KEY,
            null,
          );
          const wallpaper = () => findWallpaper(saved());
          const hydrated = createHydrated();
          const isHome = () => pagePath(location.pathname) === paths();
          onSettled(() => {
            // Mood swings in the tab title: nothing to do with the first paint, so loaded when idle.
            let stop: (() => void) | undefined;
            const idle = requestIdleCallback(() =>
              import("./lib/tab-moods").then((moods) => {
                stop = moods.startTabMoods();
              }),
            );
            return () => {
              cancelIdleCallback(idle);
              stop?.();
            };
          });
          return (
            <>
              <RouteHead />
              <Backdrop src={wallpaper()?.src} />
              <SiteHeader
                home={paths()}
                isHome={isHome()}
                centered={wallpaper() !== undefined}
              />
              <div class="mx-auto max-w-3xl px-3 pt-4 pb-16">
                <Loading>{route.children}</Loading>
              </div>
              <SiteFooter
                author={site.author}
                playHref={paths({ game: "true" })}
                backdropsHref={paths["wall-of-papers"]()}
                gameActive={
                  hydrated() && isHome() && location.query.game === "true"
                }
              />
            </>
          );
        }}
      </Router>
    </GameHostContext>
  );
}
