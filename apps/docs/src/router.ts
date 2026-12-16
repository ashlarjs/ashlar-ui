import { pageRoutes } from "virtual:file-routes";
import { createRouter, intentPreload } from "@solidjs/router";
import { fileRoutes } from "@solidjs/router/fs";
import { localeRouting } from "ashlarjs/i18n";

// Every file in src/routes is a route: .tsx and .mdx pages, .ts endpoints. /ja/docs/x and
// /zh-hant/docs/x match the same files as /docs/x (lib/i18n.ts).
export const Router = createRouter({
  routes: fileRoutes(pageRoutes),
  preloadLinks: intentPreload(),
  ...localeRouting(),
});

// Typed links: paths() is "/", paths.about() is "/about".
export const { paths } = Router;
