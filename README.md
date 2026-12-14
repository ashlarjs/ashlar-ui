# AshlarUI

Dense, calm, accessible UI components for **SolidJS 2.0**, with design tokens you own.

Principles:

- **Open code.** A shadcn-compatible registry: copy components into your app and edit them, or import them from the workspace packages.
- **Native desktop density.** 32px default controls, a 13px UI type scale, flat fills, no press scale.
- **Tokens only.** Every colour, radius and shadow comes from the theme. The default accent is neutral; switch it with `data-accent="blue|green|orange|rose|violet"`.
- **Motion with restraint.** Quick springs that settle without bounce, and a cross-fade under `prefers-reduced-motion`.
- **Accessible.** Real roles, roving focus, and keyboard support on every control.

## Packages

| Package | Contents |
| --- | --- |
| `@ashlar-ui/tokens` | `globals.css` (theme tokens, utilities), `theme-accents.css`, `theme-palettes.css`, `typeset.css`, `fonts.css` |
| `@ashlar-ui/core` | Shared primitives (`ControlSizeContext`, `useControlSize`) |
| `@ashlar-ui/ui` | Components (`button`, `segmented-control`, …) and libs (`cn`, motion presets) |
| `packages/registry` | `registry.json` for the shadcn CLI |
| `apps/docs` | Astro documentation site with live component pages |

## Development

Open an issue before starting a large change. Commits follow scoped Conventional Commits (`type(scope): subject`), checked in CI.

```bash
pnpm install
pnpm typecheck
pnpm dev        # docs site on http://localhost:4321
pnpm build
```

## Usage

```css
/* app.css */
@import "@ashlar-ui/tokens/styles/globals.css";
@source "../node_modules/@ashlar-ui/ui/src";
```

```tsx
import { Button } from "@ashlar-ui/ui/components/button";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
```

## License

MIT. Third-party material and its licences are listed in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
