# Docs site

Static documentation site: Astro with `@astrojs/solid-js`. Pages are `.astro`; interactive parts are Solid islands built from `@ashlar-ui/ui`.

## Layout

| Path | Role |
| --- | --- |
| `src/pages/` | Routes: landing, `/docs/*` guides, `/docs/components/` gallery, `/docs/<name>/` component pages, `/r/<name>.json` registry items |
| `src/layouts/` | `Base.astro` (document, theme pre-paint script) and `Docs.astro` (header, sidebar, pager) |
| `components/astro/` | Static chrome: header, sidebar, page header, sections, highlighted code, pager |
| `components/site/` | Solid islands for the chrome: theme switch, accent picker, mobile nav, copy buttons, icons |
| `components/docs/` | The component studio (stage + rail) and the demo registry |
| `content/docs/<name>.ts` | Per-component docs (`ComponentDoc` in `lib/doc-types.ts`): usage, examples, notes, API |
| `registry/examples/` | `<name>-demo.tsx` (main demo) and `<name>/<id>.tsx` (named examples) |
| `lib/` | Registry reading, navigation, highlighting (Shiki), theme keys, URL helpers |

## Navigation tests

Run from `apps/docs` with a fresh static build. Playwright starts Astro preview on loopback port 4389 and stops it after the tests.

```sh
pnpm build
pnpm exec playwright install chromium
pnpm exec playwright test
```

With Google Chrome already installed, skip the Chromium install and run `CHROME_CHANNEL=chrome pnpm exec playwright test`. Failure traces are saved under `node_modules/.cache/navigation-tests/`.

## Authoring a component page

1. Add the registry item in `packages/registry/registry.json` with `meta.category`.
2. Add `registry/examples/<name>-demo.tsx` and any `registry/examples/<name>/<id>.tsx`.
3. Add `content/docs/<name>.ts`, listing the examples by `id`.
4. `pnpm dev`, check the page in light and dark mode, then `pnpm build`.

The page, sidebar entry, gallery card and `/r/<name>.json` are generated from those files; nothing else is registered by hand.
