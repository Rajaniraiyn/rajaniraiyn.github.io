import { createRouter, intentPreload } from "@solidjs/router";
import { fileRoutes } from "@solidjs/router/fs";
import { pageRoutes } from "virtual:file-routes";

export const Router = createRouter({
  // Draft posts are only in dev's route tree; the build skips them (vite.config.ts `toPath`).
  routes: fileRoutes(pageRoutes),
  base: import.meta.env.BASE_URL,
  preloadLinks: intentPreload(),
});
export const { paths } = Router;
