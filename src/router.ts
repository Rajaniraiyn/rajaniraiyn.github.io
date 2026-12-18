import { createRouter, intentPreload } from "@solidjs/router";
import { fileRoutes } from "@solidjs/router/fs";
import { pageRoutes } from "virtual:file-routes";
import { blogEnabled } from "./meta";

const routes = fileRoutes(pageRoutes);

export const Router = createRouter({
  // The blog stays in the tree, typed, but unrouted until `VITE_BLOG=true`.
  routes: (blogEnabled(import.meta.env)
    ? routes
    : routes.filter(
        (route) => !route.path.startsWith("/feed"),
      )) as typeof routes,
  base: import.meta.env.BASE_URL,
  preloadLinks: intentPreload(),
});
export const { paths } = Router;
