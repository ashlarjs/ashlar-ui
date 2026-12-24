---
name: ashlar-design
description: Design and motion rules for AshlarUI screens, from one control to a landing page. Use when composing blocks, templates, dashboards, settings pages, landing pages or heroes, when choosing motion (springs, durations, entrances, exits, indicators, number rolls), or when reviewing a screen as a designer before committing.
---

# AshlarUI design and motion

`skills/ashlar-ui/SKILL.md` covers how to write a component: Solid 2, prop contracts, tokens and the Kobalte boundary. This skill covers how things should **look and move** once they are composed: pages, blocks, templates and the motion between states.

The house look is a calm, dense desktop tool: neutral surfaces, one hairline language, colour only where it means something, and motion that shows where things come from and go to, then gets out of the way.

## Workflow

- [ ] 1. Pick the level: control, block (one region: a KPI row, a settings group, an inbox), template (a whole screen) or marketing page. Read the matching reference.
- [ ] 2. Compose from library parts first. A lookalike of a part that exists is a bug.
- [ ] 3. Set density, then hierarchy, then colour, then motion, in that order.
- [ ] 4. For a motion review or polish pass, use [the state guide](references/motion.md#choose-by-state). Identify the affected state and observe a reversal before judging the result.
- [ ] 5. Screenshot in light and dark, at the stage width and at 390px. Judge it with the review list below before committing.

## References

| File | Read when |
| --- | --- |
| `references/motion.md` | Any animation: springs, durations, enters and exits, indicators, numbers, text effects, loaders, reduced motion |
| `references/pages.md` | Landing pages, heroes, marketing sections, pricing, changelog and docs pages |
| `references/blocks.md` | Dashboards, settings, tables, inboxes, empty states, templates, galleries and preview frames |

## Core rules

### Surfaces and colour

1. **One raised layer.** The page or shell is the ground; cards sit on it with `shadow-raised`. Never a raised card inside a raised card, never a tinted tray holding a cramped track inside a card. Inside a surface, separate with space or `divide-border-subtle` hairlines.
2. **Neutral by default.** Buttons, selected rows, tabs and segmented controls are neutral (`bg-fill-active`, a raised thumb). Colour carries status (success, warning, destructive, info) or data (`var(--chart-n)` in order). Never a blue or accent-tinted selected state.
3. **Quiet numbers.** Totals, counts and progress stay in foreground or muted text. Colour lives in the delta chip or the status badge, not in the number.
4. **Elevation is the edge.** Shadow tokens already carry a hairline; never add a border on top. Floating layers step up: `shadow-surface` for menus, `shadow-xl` for dialogs.

### Density and type

5. **Desktop density.** 32px controls, 13px UI text, 26px menu rows, 4px grid. Icon and label `gap-1.5`, control groups `gap-2`, card padding `p-4`, sections `gap-6`. Space groups content before any line does.
6. **Two weights.** Titles `font-semibold`, labels and buttons `font-medium`, body normal. `tracking-tight` only from `text-xl` up. `tabular-nums` on anything that changes or aligns.
7. **One left edge.** Navigation labels, group labels and rows share a text edge; hierarchy comes from type and spacing, not indents or guide lines.
8. **Fragment copy.** Descriptions are one plain sentence of about 12 words, saying what the thing is for. No colon lists, no stacked adjectives (powerful, seamless, modern). The preview explains the look; text covers what it can't show.

### Motion

9. **Motion shows causality.** Animate where something comes from and where it goes. If the motion says nothing (a frequent toggle, a row hover), change instantly or with a 120ms fill.
10. **One surface moves.** An indicator, highlight or thumb slides between items as one element; two elements fading in and out read as a flicker.
11. **Springs settle without bounce.** Use the installed indicator helper. Current tabs and segmented controls use `SPRING_TABS`, other thumbs use `SPRING_THUMB`, and panels use `SPRING_PANEL`. Overshoot only for a small pop in place.
12. **Leave quieter than you arrive.** Exits are a step faster than entrances, with a short fixed offset at most.
13. **One eye-catching motion per area.** A card, panel or message gets at most one animated thing at a time.
14. **Reduced motion keeps the change.** Under `prefers-reduced-motion`, apply the new state immediately. A brief opacity change can help when content swaps.

### Layout stability

15. **Nothing jumps.** Rows, cards and buttons keep their size across states. Swap text in place; reserve space for loading and error lines.
16. **Fit the container, not the viewport.** Blocks and templates use container queries (`@container`, `@xl:`, `@4xl:`) so they work in a preview frame, a sidebar or a full page.

## Reviewing a screen

Look at the screenshot as a designer before you commit. Each line must pass:

- The eye lands first on the one thing the screen is for (the KPI row, the headline, the form).
- No box in a box, no doubled edges, no tray around a single control.
- Nothing is coloured that doesn't mean something; selected states are neutral.
- Columns and baselines line up; numbers are tabular and right-aligned in tables.
- Text fits: no truncated labels at the stage width, no orphaned single word on a heading.
- The same information is not shown twice (a progress bar beside a percentage that already says it).
- Light and dark both hold contrast; hairlines are visible but quiet in both.
- Motion: tab through and use it with the keyboard; nothing flickers, overshoots or blocks input; reduced motion still shows every state.
- At 390px the layout stacks without horizontal page scroll; tables scroll inside their frame.
