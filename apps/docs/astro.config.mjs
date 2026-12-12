// @ts-check
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import solid from "@astrojs/solid-js";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import rehypeHeadingAnchors from "./lib/rehype-heading-anchors.mjs";

/** @param {string} p */
const r = (p) => fileURLToPath(new URL(p, import.meta.url));

/*
 * AshlarUI Pro lives in a private sibling checkout (../ashlar-ui-pro from the repo root, or
 * ASHLAR_PRO_DIR). When it is there, `@ashlar-pro/*` points at it and Pro pages get live demos;
 * when it isn't, `@ashlar-pro/*` points at ./pro-stub and Pro pages show a placeholder.
 * Pro files import the free packages by name, so those names are pinned to this workspace's
 * source and Solid is deduped: one copy of every module, wherever the importer lives.
 */
const PRO_DIR = resolve(process.env.ASHLAR_PRO_DIR || r("../../../ashlar-ui-pro"));
const HAS_PRO = existsSync(resolve(PRO_DIR, "registry.json"));
const UI = r("../../packages/ui/src");
const proAliases = HAS_PRO
  ? [
      { find: /^@ashlar-ui\/pro\/components\/(.+)$/, replacement: `${PRO_DIR}/src/components/$1.tsx` },
      { find: /^@ashlar-ui\/ui\/components\/(.+)$/, replacement: `${UI}/components/$1.tsx` },
      { find: /^@ashlar-ui\/ui\/icons$/, replacement: `${UI}/icons/index.tsx` },
      { find: /^@ashlar-ui\/ui\/lib\/nav-menu$/, replacement: `${UI}/lib/nav-menu.tsx` },
      { find: /^@ashlar-ui\/ui\/lib\/(.+)$/, replacement: `${UI}/lib/$1.ts` },
      { find: /^@ashlar-ui\/core\/control-size$/, replacement: r("../../packages/core/src/control-size.ts") },
    ]
  : [];

// Static site served at the domain root (https://ashlarui.com). BASE_PATH supports subpath previews (e.g. GitHub Pages).
export default defineConfig({
  site: process.env.SITE_URL || "https://ashlarui.com",
  base: process.env.BASE_PATH || "/",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [solid(), mdx()],
  markdown: {
    rehypePlugins: [rehypeHeadingAnchors],
    // Both themes as CSS variables; globals.css picks one per mode.
    shikiConfig: { themes: { light: "github-light", dark: "github-dark" }, defaultColor: false },
  },
  devToolbar: { enabled: false },
  // Links load on hover, so a page change under the ClientRouter is usually instant.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: [
        { find: /^@\//, replacement: r("./") },
        { find: /^@ashlar-pro\//, replacement: `${HAS_PRO ? PRO_DIR : r("./pro-stub")}/` },
        ...proAliases,
      ],
      dedupe: ["solid-js", "@solidjs/web"],
    },
    server: { fs: { allow: [r("../.."), ...(HAS_PRO ? [PRO_DIR] : [])] } },
    // Workspace packages ship TypeScript source; let Vite compile them for SSR.
    ssr: { noExternal: [/^@ashlar-ui\//, /^@kobalte\//] },
  },
});
