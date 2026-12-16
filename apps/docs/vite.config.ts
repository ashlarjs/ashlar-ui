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

const mark = `<svg viewBox="0 0 32 32" fill="currentColor"><path d="M10.75 2h10.5l3 8H7.75Z"/><path d="M7 12h8.5l-3 8H4Z"/><path d="M18 12h7l3 8H15Z"/><path d="M3.25 22h25.5l3 8h-9.5l-1.125-3H10.875L9.75 30H.25Z"/></svg>`;

export default defineConfig({
  plugins: [
    {
      // Tells the page a rebuild began, so <DevStatus /> can say so before the update arrives.
      name: "ashlar-dev-status",
      apply: "serve",
      configureServer(server) {
        server.watcher.on("change", () => server.ws.send({ type: "custom", event: "ashlar:compiling" }));
      },
    },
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
        { title: "Showcase", href: "/showcase" },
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
      ashlar: {
        deploy: "static",
        // English at the root, the others under /zh-hant/ and /ja/ (lib/i18n.ts LOCALES).
        i18n: { locales: ["en", "zh-hant", "ja"], defaultLocale: "en" },
        // Pages that moved or went away; each also applies under /zh-hant/ and /ja/.
        redirects: { "/docs/loader": "/docs/spinner" },
      },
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
