import { readFileSync } from "node:fs";
import path from "node:path";
import { quartzdocs } from "quartzdocs/vite";
import { defineConfig } from "vite-plus";
import { REPO_URL } from "./lib/pages.ts";
import { HAS_PRO, PRO_DIR, proAliases } from "./pro.ts";

/*
 * Builds with buyer sign-in set PUBLIC_ACCOUNT=on (the Pro deploy does for UAT): the header shows
 * the account link, and in dev /account and /api/auth go to the sign-in Worker's `cf dev` in the
 * Pro checkout (buyer-auth, port 8788), or ASHLARUI_ACCOUNT_DEV.
 */
const ACCOUNT = process.env.PUBLIC_ACCOUNT === "on";
const accountDev = process.env.ASHLARUI_ACCOUNT_DEV || "http://localhost:8788";

// vp fmt and lint cover the app (src, scripts, config). Generated files are skipped, and so are the
// data and components shared with the rest of the repo, which keep the repo's own style.
const ignored = [
  "file-routes.d.ts",
  "dist/**",
  "pro-stub/**",
  ".ashlar/**",
  "src/routes/docs/(components)/**",
  "registry/**",
  "content/**",
  "components/**",
  "lib/**",
  "public/**",
  "scripts/og-image.html",
  "scripts/render-og.sh",
];

/*
 * The header mark is the animated span (assets/brand/ashlar-motion.svg): its stones lift and settle
 * once on load. Cropped to the 32-unit mark so it sits at the same size as the static one, with
 * overflow visible for the lift. Document.tsx sets data-mark-played once it has run, so a new page
 * (each route mounts its own header) shows it at rest instead of playing it again. Hovering the logo
 * link plays it once more (data-replay).
 */
const mark = readFileSync(path.resolve(import.meta.dirname, "../../assets/brand/ashlar-motion.svg"), "utf8")
  .replace(/ width="32" height="32"/, "")
  .replace('viewBox="-6 -6 44 44"', 'viewBox="0 0 32 32" overflow="visible"')
  .replace(".ashlar-span > path {", ":root:not([data-mark-played]) .ashlar-span > path, .ashlar-span[data-replay] > path {")
  .replace(/\s*\n\s*/g, " ");

export default defineConfig({
  plugins: [
    quartzdocs({
      title: "AshlarUI",
      description: "Solid 2 components for dense, desktop-first apps.",
      siteUrl: "https://ashlarui.com",
      logo: mark,
      github: REPO_URL,
      links: [
        { title: "Docs", href: "/docs" },
        { title: "Components", href: "/docs/components" },
        { title: "Blocks", href: "/docs/components#blocks" },
        { title: "Icons", href: "/icons" },
        { title: "Blog", href: "/blog" },
      ],
      cta: { title: "Get Pro", href: "/docs/pro" },
      header: "components/site/header.tsx",
      groups: [
        { title: "Getting started", icon: "book" },
        { title: "Foundations", icon: "sliders" },
        { title: "Forms", icon: "type" },
        { title: "Overlays", icon: "panel" },
        { title: "Display", icon: "grid" },
        { title: "Navigation", icon: "navigation" },
        { title: "Text", icon: "file" },
        { title: "Motion", icon: "play" },
        { title: "Effects", icon: "sparkles" },
        { title: "Data", icon: "table" },
        { title: "Charts", icon: "chart" },
        { title: "Agents", icon: "bot" },
        { title: "Blocks", icon: "box" },
      ],
      ashlar: { deploy: "static" },
      ashlarUi: "../..",
    }),
  ],
  resolve: {
    alias: [{ find: /^@\//, replacement: `${import.meta.dirname}/` }, ...proAliases],
    dedupe: ["solid-js", "@solidjs/web"],
  },
  ssr: {
    noExternal: [/^@fontsource(?:-variable)?\//],
  },
  envPrefix: ["VITE_", "PUBLIC_"],
  server: {
    proxy: ACCOUNT
      ? { "/account": accountDev, "/api/auth": { target: accountDev, changeOrigin: false } }
      : undefined,
    fs: { allow: [path.resolve(import.meta.dirname, "../.."), ...(HAS_PRO ? [PRO_DIR] : [])] },
    watch: { ignored: ["**/dist/**", "**/.ashlar/**"] },
  },
  build: { target: "esnext" },
  fmt: { ignorePatterns: ignored },
  lint: { ignorePatterns: ignored },
});
