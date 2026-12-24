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
- Format dates and numbers with `useFormatLocale(() => props.locale)`: the provider's locale, else `en-US` until mounted and the browser's after, so server and first client render match.

## Build for Solid 2.0, not a React port

AshlarUI exists because it is built for Solid 2.0. Before writing a component, ask what Solid 2's reactive graph already does for it. A component that copies a React library's `useState` / `useEffect` state machine into `createSignal` / `createEffect` is the wrong design, even if it works.

| The component needs | Use | Not |
| --- | --- | --- |
| Data from a server | An async `createMemo(async () => …)` / `createProjection`, or an accessor the caller passes in | An effect that fetches and writes a signal |
| To drop stale responses | Nothing: the graph discards the result of a computation that has re-run | Generation counters, "latest request" flags |
| To show a refresh | The held previous value plus `isPending(() => x())`: dim it, show a thin progress line | Clearing to a skeleton, an `isFetching` prop |
| Input that reacts before data lands | `latest(() => x())` | A second signal kept in sync by hand |
| A value that resets when its input changes | A derived writable signal: `createSignal(() => (input(), initial))` | An effect that calls the setter |
| A first load or a failure | `<Loading fallback on={key()}>`, `<Errored fallback={(err, reset) => …}>`, or an error value the memo returns | `status: "loading" \| "idle" \| "error"` signals |
| A mutation | `action(function* () { … })` with `createOptimistic` / `createOptimisticStore`, then `refresh(source)`; `affects(source)` to mark it pending | Hand-written rollback; `state="loading"` as the main API |
| To cancel a request | An `AbortController` aborted in `onCleanup` of the computation that started it (the graph drops stale results but does not cancel the network) | Controllers kept in closure state |

- A public API that shows server data accepts the **source** (an accessor or async memo). A manual state prop may stay as a fallback for callers without one. Never add `isLoading` / `isFetching` / `isError` props.
- Expose the async states as attributes for styling (`data-pending`, `data-stale`, `data-optimistic`, `data-error`); they can be set together, so don't fold them into one `data-state`.
- If no primitive fits, write `shortcut: <why>` at that line.
- Solid 2 is newer than most training data. Read the signatures and doc comments in `node_modules/@solidjs/signals/dist/types` (`verdict.d.ts` for `isPending`/`latest`, `core/action.d.ts`, `affects.d.ts`, `store/index.d.ts`) and `solid-js/types/client/flow.d.ts` (`Loading`, `Errored`) instead of guessing from Solid 1 or React.

### Solid 2 async pitfalls

Each of these cost a debugging session on `table-async`; check them before calling an async component done.

- **A new async memo is *loading*, not *pending*.** It has no value yet, so reading it suspends to the nearest `<Loading>` and holds everything under it; `isPending` cannot show the wait. For "load more", "next page" or any request that follows the first, keep one long-lived async memo that already holds a value and change its input, then fold each answer into the list with a memo.
- **Give synchronous children `latest(() => x())`, not the held value.** A sync component (Table, a list, a chart) that re-reads a held async value in the frame where `isPending` flips holds that whole frame, so the loading band and dimming never paint.
- **A value that is not there yet throws in a component body** (`PENDING_ASYNC_UNTRACKED_READ`), it does not suspend. Gate a sync child that reads its props while it sets up with `<Show when={x()}>` inside `<Loading>`.
- **Effects never compare.** When an effect's compute re-runs, the effect runs, even if the value is equal. Read the value through a `createMemo` (it compares with `===`) when the effect must fire only on a real change.
- **A write that starts async work holds every other write in its frame.** When the request is triggered from an effect callback or a handler that also writes other state (scroll, selection), wrap it in `onFlush(() => …)`.
- Solid ships agent guides in `node_modules/solid-js/skills/` (`solid-2.0`, `solid-2.0-cheatsheet`, `reactivity-diagnostics`). Every dev diagnostic code has a section there; read it before changing code to silence one.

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
| `labels` | Per-instance override of the component's built-in words, typed `Partial<UiMessages["<namespace>"]>`. It wins over `LocaleProvider`. See Words and locale below. |
| `name` | Submits through a native or hidden input in the format the docs state (dates are `YYYY-MM-DD`). |
| `data-slot` | Every rendered part carries `data-slot="<component>-<part>"` for styling and tests. |

### Field

Wrap form controls in `<Field>` with a `<FieldLabel>`, `<FieldDescription>` and `<FieldError>`. A control joins the Field through `useFieldControl()` (its `id`, `aria-describedby`, `aria-invalid`, `disabled`, `required`) and `useField()` (`labelId`, `invalid()`). When a primitive sets its own `aria-labelledby` (Kobalte's Select points it at the value), add `field.labelId` to it, or the Field's `<label for>` is overridden.

### Words and locale

Every built-in word comes from `LocaleProvider` (`components/locale-provider.tsx`, built on `@solid-primitives/i18n`). Never hardcode English in a component.

- `components/locales/en.ts` is the source of truth: one flat namespace per component, named after its file in camelCase (`date-picker.tsx` → `datePicker`). Words with a value are typed functions (`pageOf: (page: number, count: number) => …`), never string concatenation in the component.
- Read words with `const labels = useLabels("datePicker", () => props.labels)`, then `labels().clear`. It stays reactive when the language changes.
- Format dates and numbers with `const locale = useFormatLocale(() => props.locale)` and `Intl.*(locale(), …)`. Never call `toLocaleString()` or `Intl` without a locale.
- A new word goes into `locales/en.ts` and every other file in `locales/` (`ja`, `zh-hant`, `zh-hans`). `locale-provider.test.tsx` fails when a locale misses a key.
- A component with built-in words lists `locale-provider` in its registry `registryDependencies`.
- Users set the language with `<LocaleProvider locale="ja" messages={ja}>`. Nested providers merge key by key. `useI18n()` gives `{ locale, dir, messages, t }` for app code.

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

For a new or revised transition, inspect the mounted part and its owner. In this repo consult the [state guide](../ashlar-design/references/motion.md#choose-by-state) and component map. When working from an installed registry snapshot, check which helpers it exports.

- **State ownership.** Let Solid and Kobalte control open, selected, disabled, focus and ARIA state. Animate their visible consequences. Prefer the component's existing presence and placement hooks. Avoid adding a second transform to the positioning element.
- **Interruption.** Use named CSS properties for reversible changes. For measured motion, read the current visual position before cancelling, then retarget the stable layout destination. Guard completion callbacks against stale runs. Cancel owned frames, observers and animations on cleanup. A cancelled exit must not hide a reopened surface.
- **Verification.** Test a reversal before the first motion settles, then unmount. Verify focus restoration, one change per intended activation and no remaining hit blocker. Repeat with reduced motion. Commit state even when no animation or transition event fires.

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

- Use the component’s existing spring for panels and thumbs. Current Tabs and SegmentedControl use `createIndicatorMotion(SPRING_TABS, …)` for selection.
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
3. Built-in words: a namespace in `components/locales/en.ts` and every other locale file, read with `useLabels`.
4. Docs: `apps/docs/content/docs/<name>.ts` plus examples in `apps/docs/registry/examples/<name>-demo.tsx` and `<name>/*.tsx`.
5. `pnpm typecheck && pnpm test && pnpm build`, then check the page in the browser.
6. Third-party code is credited only in `THIRD_PARTY_NOTICES.md`.
