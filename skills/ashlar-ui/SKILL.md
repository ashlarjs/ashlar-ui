---
name: ashlar-ui
description: Build or change UI with AshlarUI, the SolidJS 2.0 component library (@ashlar-ui/*). Use when writing Solid 2 components, adding or editing an AshlarUI component, or styling with its Tailwind v4 tokens and motion rules. Covers public prop contracts, theme tokens, motion, Solid 2 conventions and the Kobalte boundary.
---

# AshlarUI

Dense, calm, accessible components for **SolidJS 2.0**, styled with **Tailwind CSS v4** tokens and built on **Kobalte** for behaviour. Components ship as a shadcn registry: install them, then the code is the app's own.

This is Solid, not React. There are no hooks, no `useState`, no `useEffect`, no React bindings.

## Before you write code

1. If the component exists, install it instead of writing it: `pnpm dlx shadcn@latest add <site>/r/<name>.json`. `<site>/llms.txt` lists every component and links each page's Markdown (`/docs/<name>.md`), which has the usage, examples, API table and accessibility notes.

## Solid 2.0 conventions

- JSX types come from `@solidjs/web` (`import type { JSX } from "@solidjs/web"`). There is no `solid-js/web`.
- Props: `omit(props, "class", …)` to forward the rest, `merge(defaults, props)` for defaults. `splitProps` and `mergeProps` do not exist. Never destructure `props`; read `props.x` where it is used so it stays reactive.
- Forward a group of computed props as an object of **getters**, not a plain object literal, so each value stays reactive and the receiver is not handed a new props object on every change:
  ```tsx
  const naming = { get "aria-label"() { return label(); } };
  <KSelect.Trigger {...naming} />
  ```
- `createEffect(compute, effect)` takes two functions; the effect may return a cleanup. `onSettled(fn)` runs after mount and returns its cleanup; `onCleanup` inside it throws.
- A context is its own provider: `<ControlSizeContext value="sm">`.
- `<For>` children receive the item value (not an accessor). `<Show>` keeps its child across truthy values; add `keyed` when the child must change with the value.
- Read initial values for uncontrolled state with `untrack(() => props.defaultValue)`.
- No `batch` or `createComputed`. IDs from `createUniqueId()`.
- Animate with `motion`'s vanilla `animate()` on refs, never a React binding.
- Text that depends on the browser's locale prints `en-US` until mounted (`onSettled`), so server and first client render match.

## Public prop contracts

Every component follows these, so they read the same across the library.

| Prop | Contract |
| --- | --- |
| `value` / `defaultValue` / `onChange` | Controlled when `value` is set, uncontrolled from `defaultValue`. `onChange` receives the plain value (a `Date`, a string, an option), never an event. Empty is `null`. |
| `open` / `defaultOpen` / `onOpenChange` | Same pattern for anything that opens. |
| `size` | `"xs" \| "sm" \| "default" \| "lg"` = 24 / 28 / 32 / 36 px. Falls back to the nearest `ControlSizeContext`, so a toolbar sets one size for its row. |
| `invalid`, `disabled`, `required` | Booleans. Inside a `Field` they are read from the Field too. |
| `class` | Merged last with `cn()`, so callers can override. |
| `aria-label` | The accessible name when there is no visible label. It goes on the **interactive element** (the trigger, the input), never on a wrapper. A trigger that shows a value reads as "Name, Value". |
| `labels` | An object of strings for built-in controls (`{ show, hide }`, `{ previousMonth, nextMonth }`), for translation. |
| `name` | Submits through a native or hidden input in the format the docs state (dates are `YYYY-MM-DD`). |
| `data-slot` | Every rendered part carries `data-slot="<component>-<part>"` for styling and tests. |

### Field

Wrap form controls in `<Field>` with a `<FieldLabel>`, `<FieldDescription>` and `<FieldError>`. A control joins the Field through `useFieldControl()` (its `id`, `aria-describedby`, `aria-invalid`, `disabled`, `required`) and `useField()` (`labelId`, `invalid()`). When a primitive sets its own `aria-labelledby` (Kobalte's Select points it at the value), add `field.labelId` to it, or the Field's `<label for>` is overridden.

### The Kobalte boundary

Kobalte is the behaviour layer. It is an implementation detail: the public API is AshlarUI's, so it can move to another primitive layer, or another framework, without breaking callers.

- **Do not add new Kobalte-specific props to a public API.** That includes `as` (polymorphism), Kobalte's own names where ours differ (`validationState` → `invalid`, `selectionMode` → `mode`, `minValue` → `min`, `isDateUnavailable` → `isDateDisabled`, `visible` → `revealed`), `ValidComponent` generics, and Kobalte types in exported prop types.
- Map our props to Kobalte inside the component. Pass Kobalte-only options as literals or derived values, not by spreading the caller's props into the Kobalte root.
- Style with Kobalte's state attributes (`data-expanded`, `data-closed`, `data-selected`, `data-disabled`, `data-invalid`, `data-highlighted`) inside the component only. Don't document them as part of the public API; document the component's own `data-slot` parts.
- Existing components that already leak Kobalte props (some take `as` or spread `KobalteAttrs`) stay as they are, so nothing breaks. When you touch one, don't widen the leak; when you replace one, give it our prop names and keep the old ones working with a `@deprecated` note.
- One layering system: popovers, dialogs and menus all go through Kobalte. Don't mix in native `<dialog>` or the Popover API.
- A non-modal Kobalte popover does not restore focus on close. If focus was inside it (a picker's calendar), move it back to the trigger yourself.

## Tailwind v4 tokens

Colours come only from theme tokens; `strict-tokens.css` removes Tailwind's default palette, so `bg-zinc-100` or `text-green-600` produce nothing.

| Role | Use |
| --- | --- |
| Surfaces | `bg-background`, `bg-card`, `bg-popover` (opaque; anything that floats or holds content) |
| Fills | `bg-secondary`, `bg-muted`, `bg-accent`, `bg-fill-active` (translucent; hover, selected, tracks) |
| Solids | `bg-primary text-primary-foreground`, hover `bg-primary-hover`, press `bg-primary-active` (never `/90`) |
| Text | `text-foreground`, `text-muted-foreground`; coloured text off a solid uses the `-text` role (`text-destructive-text`) |
| Status | `success`, `warning`, `destructive`, `info`, each with `-subtle` and `-text` |
| Charts | `var(--chart-1)` … |
| Elevation | `shadow-raised` (cards, controls), `shadow-surface` (popovers, menus), `shadow-xl` (dialogs), `shadow-well` (fields, tracks), `shadow-chip` (keys). No border plus shadow. |
| Radius | Containers `frame-*` with `frame-p-*`, their children `rounded-inner`; controls `rounded-control` (`-md` at sm, `-sm` at xs) |
| Type | UI text is `text-ui` (13px), with `text-ui-xs`, `text-ui-sm`, `text-ui-lg` |
| Focus | `focus-visible:ring-2 focus-visible:ring-ring` |

Selected and active states stay **neutral** (`bg-fill-active text-foreground`, or a raised thumb). Never accent-coloured text on an accent-tinted background. Colour carries meaning or focus, not selection.

## Motion

Tokens live in `packages/tokens/styles/motion.css`; the same values are in `lib/motion.ts` for `animate()`.

| Token | Value | Use |
| --- | --- | --- |
| `ease-ash` | `cubic-bezier(0.22, 1, 0.36, 1)` | Default ease-out for enters and moves |
| `ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Small pops (a selected day, a check) |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Leaving |
| `duration-instant` / `quick` / `standard` / `calm` / `slow` | 120 / 160 / 220 / 320 / 420 ms | Hover colour / small toggles / most transitions / panels / large moves |
| `animate-rise` | fade in from 4px below | Content appearing |
| `animate-pop` | scale in from 0.86 | A mark appearing in place |
| `sheen` + `animate-sheen`, `animate-twinkle` | loading shimmer, sparkle | Loading and attention |
| `stagger` | `--stagger` index × `--stagger-step` (40ms) | Lists that enter together |

Rules:

- Springs settle without bounce for panels and thumbs (`SPRING_THUMB`, `SPRING_PANEL`).
- Exits are faster than enters.
- A press dips the control: buttons `active:scale-97`, icon buttons `active:scale-94`, checkboxes and radios `active:scale-92`; never when disabled or under reduced motion.
- Every component has motion fitted to what it does, listed per component in `skills/ashlar-design/references/motion.md` (Motion map).
- Under `prefers-reduced-motion`, cross-fade instead of moving: add `motion-reduce:transition-none` / `motion-reduce:animate-none`, or check `reducedMotion()` before `animate()`. The `rise` and `pop` utilities already fall back to a fade.

## Accessibility checklist

- Real roles and the keyboard model of the pattern (arrows, Home and End, Escape, Enter or Space). Kobalte provides most of it; don't fight it.
- Every interactive element has a name. Icon-only buttons get `aria-label`.
- Focus is visible, and returns somewhere sensible when a layer closes.
- Disabled options stay in place (`aria-disabled`) so the layout doesn't shift.
- Check it in a browser: tab through it, use it with the keyboard only, and read the accessibility tree.

## Adding a component in this repo

1. `packages/ui/src/components/<name>.tsx`, following the contracts above.
2. A registry item in `packages/registry/registry.json` (category, dependencies, files).
3. Docs: `apps/docs/content/docs/<name>.ts` plus examples in `apps/docs/registry/examples/<name>-demo.tsx` and `<name>/*.tsx`.
4. `pnpm typecheck && pnpm build`, then check the page in the browser.
5. Third-party code is credited only in `THIRD_PARTY_NOTICES.md`.
