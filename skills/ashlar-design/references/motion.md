# Motion

Values live in `packages/tokens/styles/motion.css` (CSS) and `packages/ui/src/lib/motion.ts` (`animate()`). Use the tokens; the numbers below explain them.

## Timing

| Token | ms | Use |
| --- | --- | --- |
| `duration-instant` | 120 | Hover and press fills, a tooltip leaving |
| `duration-quick` | 160 | Fades, a chevron turning, a popup leaving |
| `duration-standard` | 220 | Menus and popovers opening, a highlight gliding |
| `duration-calm` | 320 | Panels resizing, a card moving, an entrance |
| `duration-slow` | 420 | Whole lists entering, large moves |

- Ease: `ease-ash` (`cubic-bezier(0.22, 1, 0.36, 1)`, a strong ease-out) for enters and moves; `ease-exit` for leaving; `ease-spring` (small overshoot) only for a pop in place.
- Exits take the next step down from their entrance.
- Transition named properties (`transition-colors`, `transition-[opacity,transform]`), never `transition-all`.

## Springs

- `SPRING_THUMB` (stiffness 500, damping 40, mass 0.6): indicators, thumbs, highlights.
- `SPRING_PANEL` (stiffness 380, damping 36, mass 0.8): panels, popovers, height changes.
- A custom spring stays at 0.6 of critical damping or more: `damping ≥ 1.2 × √(stiffness × mass)`. Stiffness 300–550 and damping 30–45 cover every UI need. Panels are critically damped (no overshoot at all).
- Springs are interruptible: retarget from the current value, never restart from the start.

## Transitions for states, keyframes for one-offs

- Hover, open, checked and pressed are transitions, which retarget when the state flips mid-way.
- Keyframes only for loops (spinners, sheen) and one-time sequences (an entrance).
- **Rows highlight instantly.** List rows, menu items, sidebar links and table rows a pointer sweeps across change background with no transition.
- High-frequency actions (keystrokes, tab switches, toggles) get 160ms or less.

## Patterns

### Sliding indicator (tabs, segmented control, sidebar, pagination, tab bar)

One element measures its target (`offsetLeft`, `offsetWidth`) and springs there on `SPRING_THUMB`. Keyboard selection animates the same as a click. Measure the target, not a mid-animation frame (background tabs pause frames). Under reduced motion, jump and fade over `FADE_REDUCED`.

### Hover highlight across a list

One shared surface follows the pointer between items. It fades in from nothing on enter and fades out after a ~200ms delay on leave, so moving between items never flickers. Pointer only: touch never leaves a stuck highlight.

### Press

Standard controls answer a press with a fill change, not a scale. A press scale (0.96–0.97, never below 0.95) only where the motion is the point: hold-to-confirm, a card stack, a draggable. Disabled never scales.

### Popups and dialogs

Popups enter from `scale-96`/`98` plus opacity at `standard`, grow from their trigger's transform origin, and leave at `quick`. Use `popupMotion`, `tooltipMotion`, `dialogMotion`. A tooltip moving between neighbouring triggers glides instead of closing and reopening.

### Height changes

Containers that change height (a questionnaire step, an accordion, a panel swap) spring their height on `SPRING_PANEL` with `AutoHeight`. Collapsing content keeps its size while it closes, so text doesn't reflow mid-animation. A panel swap slides the old content out before the new one settles; inactive content is `inert`.

### Icon swaps

Copy → check, play → pause, sun → moon: both glyphs share one grid cell and cross-fade between `opacity 0, scale 0.25, blur 4px` and rest over ~300ms on `ease-ash` (`ActionSwapBlurIcon`). Under reduced motion only opacity changes.

### Numbers

Digits roll on a wheel (`DigitSwap`, `NumberTicker`, `AnimatedNumber`): each column springs to its digit, positions are percentages of the digit height (no measuring), and the change rolls from the current value, not from zero. Screen readers get the final value once (a polite live region); the rolling columns are `aria-hidden`. Not for values that change several times a second or for dense tables.

### Entrances

Only for infrequent moments: first load of a hero, an empty state, a success state. Stagger semantic chunks (headline, lede, actions, visual) 80–100ms apart with opacity, a 12px rise and 4px blur over `calm`. A list may stagger items 30–60ms (`stagger`, `--stagger-step`). Never stagger routine interactions or content the user is waiting to read. Content painted on the first frame should not wait for hydration to become visible.

### Exits

Opacity plus a short fixed offset (`y: -8` to `-12`) and up to 4px blur in about 150ms. No half-scale shrink, no full-height flight. A drawer or sheet returning to its edge may travel the whole way.

### Loading

- Delay before showing: a skeleton or spinner fades in after ~150–300ms, so fast loads never flash.
- Skeletons share one sheen sweep (`sheen` + `animate-sheen`) across all blocks, then cross-fade into the real content at the same size.
- Spinners inherit `currentColor` and loop on linear timing; under reduced motion they slow or stop.
- Agent work: a status line rolls through phases at a fixed interval (about 2s) and settles into a done state ("Thought for 6s") instead of disappearing.

### Text effects

Typing, rotating, revealing and shimmering text are for one headline or one status line per screen, never body copy. Rotating words keep the line width stable (reserve the longest word). The accessible name is the full final text.

### Pointer effects

Magnetic pull, tilt and glare are marketing-only, for one hero object at a time, and off under reduced motion and coarse pointers.

### Charts

Series draw in once on first view (a clip reveal), then update by morphing to new values. Hover dims other series and shows one tooltip; a live dot may pulse. Headline totals roll to new values.

## Reduced motion

Every movement, scale and blur is gated: `motion-reduce:` classes, or `reducedMotion()` before `animate()`. Under reduce, cross-fade (`FADE_REDUCED`) instead of cutting, loops slow or stop, and entrances start finished. The state change itself is never removed.
