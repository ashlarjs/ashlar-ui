# Docs site

The AshlarUI website and docs: an [AshlarJS](https://ashlarjs.dev) app (Solid 2, file routes,
static build) on [Quartzdocs](https://quartzdocs.dev), the docs layer built from AshlarUI's own
components. Every page is prerendered and hydrates; demos are live Solid components.

## Layout

| Path                                     | Role                                                                                                |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `src/routes/index.tsx`                   | The landing page                                                                                    |
| `src/routes/docs/*.mdx`                  | Guides: introduction, installation, theming, motion, accessibility, AI, Pro, changelog              |
| `src/routes/docs/(components)/`          | One page per component, written by `scripts/generate.ts` on every dev and build run (not committed) |
| `src/routes/(wide)/docs/components.tsx`  | The components wall, full width                                                                     |
| `src/routes/blog/`                       | Blog index, posts (from `content/blog/*.mdx`) and the RSS feed                                      |
| `src/routes/icons.tsx`                   | The icon library                                                                                    |
| `src/routes/r/[name].json.ts`            | `/r/<name>.json`: each registry item as shadcn registry-item JSON, for `shadcn add`                 |
| `src/routes/{sitemap.xml,robots.txt}.ts` | Static files, written at build time                                                                 |
| `components/docs/`                       | The component studio (stage, viewports, examples, code) and the demo loader                         |
| `components/site/`                       | Landing page parts, theme controls, outline                                                         |
| `content/docs/<name>.ts`                 | Per-component docs (`ComponentDoc` in `lib/doc-types.ts`): usage, examples, notes, API              |
| `registry/examples/`                     | `<name>-demo.tsx` (main demo) and `<name>/<id>.tsx` (named examples)                                |
| `lib/`                                   | Registry reading, i18n strings, theme keys, URL helpers                                             |

The docs navigation, search, outline, Markdown copies (`/docs/<page>.md`), `llms.txt` and
`llms-full.txt` come from Quartzdocs.

## Commands

Run from `apps/docs`:

```sh
pnpm dev         # generate the component pages, then the dev server
pnpm build       # generate, then a static build in dist (the folder the deploy uploads)
pnpm typecheck   # tsc over the app, components, examples and content
pnpm check       # vp fmt and lint over the app code
pnpm e2e         # browser checks of the built site (pnpm build first)
```

`pnpm e2e` uses Google Chrome when it is installed, otherwise Playwright's Chromium
(`pnpm exec playwright-core install chromium`).

`quartzdocs` and `ashlarjs` are linked from sibling checkouts (`../../../../quartzdocs`,
`../../../../ashlarjs`) until they are published.

## Authoring a component page

1. Add the registry item in `packages/registry/registry.json` with `meta.category`.
2. Add `registry/examples/<name>-demo.tsx` and any `registry/examples/<name>/<id>.tsx`.
   Build JSX inside the component, not at module level: on the server every element needs an
   owner, and a module has none.
3. Add `content/docs/<name>.ts`, listing the examples by `id`.
4. `pnpm dev`, check the page in light and dark mode, then `pnpm build`.

The page, sidebar entry, wall card, search entry and `/r/<name>.json` come from those files;
nothing else is registered by hand.
