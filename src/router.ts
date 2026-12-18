import { createRouter, intentPreload } from "@solidjs/router";
import { fileRoutes } from "@solidjs/router/fs";
import { pageRoutes } from "virtual:file-routes";

export const Router = createRouter({
  // Draft posts are only in dev's route tree; the build skips them (vite.config.ts `toPath`).
  routes: fileRoutes(pageRoutes),
  base: import.meta.env.BASE_URL,
  preloadLinks: intentPreload(),
});

// Every page is prerendered to its own folder's index.html, so its canonical URL ends in a slash.
// Links use that form too: no redirect hop on GitHub Pages, and one URL per page for crawlers.
const slash = (href: string) => href.replace(/^([^?#]*?)\/?(?=[?#]|$)/, "$1/");
function slashed<T extends object>(target: T): T {
  return new Proxy(target, {
    apply(fn, self, args) {
      const out: unknown = Reflect.apply(
        fn as (...args: unknown[]) => unknown,
        self,
        args,
      );
      if (typeof out === "string") return slash(out);
      return typeof out === "function" ? slashed(out) : out;
    },
    get(object, key, receiver) {
      const value: unknown = Reflect.get(object, key, receiver);
      return typeof value === "function" ? slashed(value) : value;
    },
  });
}

/** Typed hrefs for every route, with the trailing slash. */
export const paths = slashed(Router.paths);
