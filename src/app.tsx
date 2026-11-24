import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation, useRouteMatches } from "@solidjs/router";
import { Loading, Show } from "solid-js";
import { markdownPath } from "./meta";
import { Router } from "./router";
import { site } from "./site";
import { useViewTransitions } from "./view-transitions";
import "./styles.css";

function RouteHead() {
  const matches = useRouteMatches();
  const location = useLocation();
  const info = () => matches().at(-1)?.route.info;
  const pageTitle = () => info()?.title ?? site.name;
  const title = () =>
    info()?.title ? `${pageTitle()} · ${site.name}` : site.name;
  const indexed = () => !(info() && "noindex" in info()!);
  const description = () => info()?.description ?? site.description;
  const url = () => new URL(location.pathname, site.url).href;
  return (
    <>
      <Title>{title()}</Title>
      <Meta name="description" content={description()} />
      <Link rel="canonical" href={url()} />
      <Meta property="og:title" content={pageTitle()} />
      <Meta property="og:description" content={description()} />
      <Meta property="og:url" content={url()} />
      <Show
        when={indexed()}
        fallback={<Meta name="robots" content="noindex" />}
      >
        <Link
          rel="alternate"
          type="text/markdown"
          href={markdownPath(location.pathname)}
        />
      </Show>
    </>
  );
}

export default function App() {
  return (
    <Router>
      {(route) => {
        useViewTransitions();
        return (
          <>
            <RouteHead />
            <Loading>{route.children}</Loading>
          </>
        );
      }}
    </Router>
  );
}
