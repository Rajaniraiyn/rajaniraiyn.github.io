import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation, useRouteMatches } from "@solidjs/router";
import { Loading, Show } from "solid-js";
import { SiteFooter } from "./components/molecules/site-footer";
import { SiteHeader } from "./components/molecules/site-header";
import { markdownPath, pagePath } from "./meta";
import { Router, paths } from "./router";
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
      <Meta property="og:type" content={isPost() ? "article" : "website"} />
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

export default function App() {
  return (
    <Router>
      {(route) => {
        useViewTransitions();
        return (
          <>
            <RouteHead />
            <SiteHeader
              brand={site.author}
              home={paths()}
              links={[
                { label: "Home", href: paths() },
                { label: "Feed", href: paths.feed },
              ]}
            />
            <Loading>{route.children}</Loading>
            <SiteFooter />
          </>
        );
      }}
    </Router>
  );
}
