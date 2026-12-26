# Motion

Values live in `packages/tokens/styles/motion.css` (CSS) and `packages/ui/src/lib/motion.ts` (`animate()`). Use the tokens; the numbers below explain them.

## Choose by state

For a review, describe the observed break and a reproduction. For polish, preserve the interaction and adjust only the property causing the problem. For a new interaction, identify the trigger, the element that persists and the final state before picking a pattern from the motion map. Use the component's current implementation as the baseline.

| Situation | First choice | Stress case |
| --- | --- | --- |
| Input gains focus or validation changes | Show focus immediately. Change the existing surface or helper text in place. | Tab away while validation is pending. Keep the value and avoid shifting the next control. |
| Trigger opens a floating surface | Use the resolved placement after collision handling. A centred dialog stays centred. A sheet follows its edge. | Open beside a viewport edge, dismiss and reopen during exit. Check the origin, focus and backdrop. |
| Selection moves within a track | Follow one indicator across stable options. Use independent fills for multiple simultaneous choices. | Select A, B, C rapidly, then resize or change language. Only the current selection should remain highlighted. |
| Button waits for a request | Preserve the hit area and label width. Separate immediate press feedback from a delayed busy indicator. | Try instant success, failure during loading and retry. No spinner flash or stale success check. |
| Text or metrics update | Keep stable text still. Animate only the changed unit when it helps comparison. Show exact values immediately for sensitive amounts. | Change sign, precision or digit count. Announce the final value once. |

When refining existing motion, compare timing, easing, travel, scale and blur against the job of the transition. Pick the corresponding Ashlar token by intent. If a menu looks sluggish, inspect delays and nested animations before speeding up every transition. If text smears, remove blur or scale before changing duration. Preserve quiet states.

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

- `SPRING_THUMB` is the default for thumbs and highlights.
- `SPRING_TABS` drives the selected indicator in Tabs and SegmentedControl in the current source. Verify the installed version before using the helper outside this repo.
- `SPRING_PANEL` (stiffness 380, damping 36, mass 0.8): panels, popovers, height changes.
- A custom spring stays at 0.6 of critical damping or more: `damping ≥ 1.2 × √(stiffness × mass)`. Aim for a panel that settles without visible bounce.
- Springs are interruptible: retarget from the current value, never restart from the start.

## Transitions for states, keyframes for one-offs

- Hover, open, checked and pressed are transitions, which retarget when the state flips mid-way.
- Keyframes only for loops (spinners, sheen) and one-time sequences (an entrance).
- **Dense rows highlight instantly.** Table rows, sidebar links and long lists a pointer sweeps across change background with no transition. Short lists inside a popup (menu, select, combobox, command) share one gliding highlight instead (`trackHighlight`).
- Commit frequent input and selection immediately. Keep timed feedback for typing and toggling at `quick` or shorter. Allow a retargetable tab spring to settle independently of input.

## Patterns

### Sliding indicator (tabs, segmented control, sidebar, pagination, tab bar)

Measure the destination from stable layout. For a reversal, start from the current visual box and retarget the same element. Tabs and SegmentedControl use `createIndicatorMotion` with `SPRING_TABS`. A resize notification reporting the same destination must not interrupt the spring. Keyboard selection follows the same target. Under reduced motion, place the indicator immediately and use the component's opacity fallback.

### Hover highlight across a list

One shared surface follows the pointer between items. It fades in from nothing on enter and fades out after a ~200ms delay on leave, so moving between items never flickers. Pointer only: touch never leaves a stuck highlight.

### Press

Everything pressable dips on press, so the hand feels the click: buttons 0.97, icon buttons 0.94, checkboxes, radios and small round controls 0.92, cards and large surfaces 0.98–0.995. The dip is quick (`duration-150`, ease-out) and springs back on release. Disabled and read-only never dip; under reduced motion nothing scales.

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

### Container transform (FLIP + clip-path morph)

When a card, code block or link opens into a centered inspection window (such as `Glance`), morph the container from the trigger's live rect instead of popping in from the center:

- **Uniform scale + sampled `clip-path`:** set `transform-origin: 0 0` and sample ~12 keyframes (`offset: 0..1`) combining `translate(dx, dy) scale(s)` with `clip-path: inset(0 right bottom 0 round radius/s)`. Uniform `scale(s)` keeps text and inner layout from squishing; 12 sampled steps keep all four outer edges and border-radius moving linearly without mid-flight wobble.
- **Curve and timing:** `ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`), 460ms open and 380ms close.
- **Delayed exit fade & interruption:** on close, reverse the 12 keyframes back to the trigger's live rect and hold `opacity: 1` through the first 55% (`[{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }]`) so the window stays solid while flying home and dissolves on landing. Closing mid-open calls `reverse()` on the active animation. Under reduced motion, cross-fade in place.

## Reduced motion

Every movement, scale and blur is gated: `motion-reduce:` classes, or `reducedMotion()` before `animate()`. Under reduce, cross-fade (`FADE_REDUCED`) instead of cutting, loops slow or stop, and entrances start finished. The state change itself is never removed.

## Inspect the moving state

Capture the component at rest, mid-change and after interruption. Exercise rapid reversal, keyboard dismissal, disabled controls, resizing and unmount. Inspect the actual overlay in its portal. Check that the final state, hit target and focus agree and no invisible layer captures input. Repeat with reduced motion and zero duration. Report skipped checks. Screenshots with animation disabled only verify static layout.

Method reference — [Transitions.dev design-system and polish skills](https://github.com/Jakubantalik/transitions.dev/tree/c9e195088f3d7018d29f859e0e6d1d7d8634355a/skills). Use Ashlar's own tokens, components and examples.

## Motion map

Each component has its own motion. Every row is the best version found across the reference libraries, rebuilt with our tokens. A new component gets a row before it ships. Status: ✓ shipped, ◻ to do.

Shared tools: `popupMotion`, `tooltipMotion`, `dialogMotion` (`lib/motion.ts`) and `trackPopupSide`, `trackHighlight`, `moveSurface`, `fromKeyboard` (`lib/glide.ts`).

### Controls

| Component | Motion | Values | Status |
| --- | --- | --- | --- |
| Button | Dips on press; a stateful button swaps its label and icon with a blur cross-fade. | Press 0.97 (icon 0.94), 150ms ease-out; swap ~300ms `ease-ash`, blur 4px | ✓ press · ◻ swap check |
| Checkbox | The box dips; the check draws its stroke in and undraws on uncheck. | Press 0.92; stroke 300ms `ease-ash`, 75ms delay | ✓ |
| Radio | One dot travels from the old choice to the new one (`trackSelected`). | Press 0.92; `SPRING_THUMB`; reduced: jump | ✓ |
| Switch | The thumb stretches toward its destination while pressed, follows a drag and springs across; a refused change shakes once. | Stretch 4px; 300ms overshoot curve; shake ±3px over 320ms | ✓ |
| Slider | The thumb grows on hover and more while dragged; the value label pops above it. | Hover 1.05, drag 1.1, 120ms | ✓ |
| Segmented control, Tabs, Toggle group | One raised thumb, fill or underline springs between options; toggles dip on press; a multiple-choice toggle group fills each item in place. | `SPRING_TABS` for Tabs and SegmentedControl. Keep ToggleGroup on its own implementation. Keyboard selection glides. | ✓ |
| Rating | Stars fill up to the pointer; a picked star pops. | `animate-pop` | ◻ |
| Input, Textarea, Field | Error text drops in from above with blur; an invalid submit shakes the field. | y −4px, blur 4px, 200ms; shake once | ◻ |
| Input OTP | The caret blinks in the active slot; each typed digit rises into its slot. | `animate-rise` | ◻ |
| Number input | The value rolls up or down with the step direction. | Digit wheel | ◻ |

### Popups and overlays

| Component | Motion | Values | Status |
| --- | --- | --- | --- |
| Menu, Context menu | Grows out of the trigger (or pointer) with a 6px travel; one highlight glides under the pointer and jumps with the arrow keys; checks pop in and out; keyboard opens and Escape are instant. | Open 0.94→1, 220ms `ease-ash`; exit 0.97, 120ms; highlight `SPRING_THUMB`; check 0.6→1 160ms | ✓ |
| Select | Opens like a menu with a gliding highlight; selected rows show only a check; the trigger's label rolls up to the new value. | `animate-roll-in`: y 70%→0, blur 2px, 180ms | ✓ |
| Combobox, Multi select | Opens like a menu with a gliding highlight; selected rows show only a check. | As menu | ✓ |
| Command | One gliding highlight; results resize the panel smoothly. | Height `SPRING_PANEL` | ◻ |
| Popover, Hover card | Grows out of the trigger with travel (`PopupGlide`). | As menu | ✓ |
| Tooltip | Small scale and fade; moving between neighbouring triggers glides instead of reopening. | `tooltipMotion` | ◻ glide |
| Dialog, Alert dialog | Rises and scales in over a fading backdrop; leaves quicker. | `dialogMotion` | ✓ |
| Glance | Container transform from the clicked card, code block or link into a centered window and back; floating rail enters slightly after; optional bottom `sheet` mode. | 12-step FLIP + uniform `scale` + `clip-path: inset() round`, `ease-drawer`, 460ms open / 380ms close (opacity holds to 55%); interruptible `reverse()`; reduced: cross-fade | ✓ |
| Drawer, Sheet | Slides from its edge on the drawer curve and follows a drag; a fling or a long pull dismisses it. | `ease-drawer` `cubic-bezier(0.32,0.72,0,1)`, 460ms | ✓ |
| Toast | Grows from a small dot into the card with blur; stacked toasts fold; swipe flings it away. | Spring 0.45s, bounce 0.08; blur 6px; swipe 72px or 520px/s | ◻ |

### Disclosure and navigation

| Component | Motion | Values | Status |
| --- | --- | --- | --- |
| Accordion | Height eases open while the content drops 4px into place and sharpens from a blur; the chevron turns. | `animate-reveal`: 320ms `ease-ash`, y −4px, blur 4px | ✓ |
| Collapsible | As accordion; it closes a step faster than it opens. | `animate-reveal`; close 220ms | ✓ |
| Navigation menu | The panel morphs its size between items; the indicator follows the hovered item. | `SPRING_PANEL` | ◻ |
| Floating outline | The current section's line lengthens and the others fade with distance; the panel grows out of the rail's side with a short travel and leaves quicker; opened or closed from the keyboard, it appears and goes at once. | Lines 220ms `ease-ash`; panel 0.98→1, 6px, 220ms `ease-ash`; exit 160ms `ease-exit`; reduced: fade only | ✓ |
| Sidebar nav | The active pill glides between links; groups collapse with height. | `SPRING_THUMB` | ◻ |
| Pagination | The current-page fill springs to the new page. | `SPRING_THUMB` | ✓ |
| Stepper, Progress tracker | The completed line fills toward the next step; the step mark pops. | 320ms `ease-ash`; `animate-pop` | ◻ |
| Tree view | Branches fold with height; the chevron turns. | 220ms `ease-ash` | ◻ |

### Feedback and data

| Component | Motion | Values | Status |
| --- | --- | --- | --- |
| Progress, Usage meter | The bar springs to its new value. | `SPRING_PANEL` | ◻ |
| Skeleton | One sheen sweeps all blocks, then cross-fades into the content. | `animate-sheen` | ✓ |
| Spinner, Loader | Linear loops; slow down under reduced motion. | — | ✓ |
| Badge, Tag | A changed count rolls; a removed tag shrinks out. | `itemExitMotion` | ◻ |
| Table | Rows highlight instantly; sorted rows slide to their new place (off while virtualised). | `duration-calm` | ◻ |
| Number ticker, Animated number | Digits roll from the current value. | Digit wheel | ✓ |
| Value flash | The background flashes in the success or destructive tone on a rise or a fall and fades out; a new change restarts it. | 900ms `ease-ash`; colour only, so it also plays under reduced motion | ✓ |
| Agent Org Chart | A light runs up the line from a waiting agent to the person who answers it; working marks twinkle. | Light 2.4s linear, one per waiting line; cards `animate-rise`, staggered by level; reduced: a still amber line | ✓ |

### Effects

| Component | Motion | Values | Status |
| --- | --- | --- | --- |
| Aurora | Blurred colour clouds drift on slow loops and pause off screen; reduced: still. | 18s loops, each cloud a little slower | ✓ |
| Halo | Colour points drift and the field swirls into an arc that breathes; the centre eases towards a mouse or pen; 30fps, only on screen; reduced: one still frame, no follow. | `speed` 0.6; follow ~90% in 1s | ✓ |
| Dusk | Light rises from the horizon, breathes and drifts along it, and leans towards a mouse or pen; 30fps, only on screen; reduced: one still frame, no follow. | `speed` 0.5; follow ~90% in 1s | ✓ |
| Eclipse | Curved planetary limb or sweeping nebula ribbon drifts softly with subtle twinkling star dust and leans towards a mouse or pen; 30fps, only on screen; reduced: one still frame, no follow. | `speed` 0.45; `grain` 0.16; `stars` 0.45 | ✓ |
| Spotlight | A light follows the pointer and brightens the nearest border; it fades in on hover and out on leave; touch never shows it. | Fade `duration-calm`; no easing on the follow | ✓ |
| Border beam | A streak travels around the border; reduced: the whole ring glows still. | 6s per lap, linear | ✓ |

