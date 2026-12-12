# Landing and marketing pages

A product page for a UI library or SaaS tool proves its claim with the product itself. The first thing a visitor touches should be a real component, not an illustration of one.

## Page skeleton

Bands, top to bottom. Bands are told apart by space (`py-16 sm:py-20 lg:py-24`) and composition, not by rules or alternating backgrounds.

1. **Header:** wordmark, three or four links, search, theme, the repository link. Sticky, `h-12`, hairline bottom.
2. **Hero** (below).
3. **Proof of the product:** a live composition (a dashboard slice, a wall of working components) at full container width.
4. **Facts strip:** stack and version chips, or a few large numbers with labels underneath. No logo wall unless the logos are real customers.
5. **Feature rows:** each a heading, one sentence, a live preview and a link. Alternate the preview side only when rows are wide; otherwise keep one column.
6. **Templates and blocks:** a grid of live thumbnails with a viewport switch (desktop, tablet, phone) on the featured one.
7. **Pricing** (when there is a paid tier): see below.
8. **Quotes:** one set large, two or three beside it at reading size. Real people only.
9. **Questions:** the heading on the left, an accordion on the right.
10. **Close:** a flat field with the ask on the left and both actions on the right.
11. **Footer:** link columns, the licence line, the copyright year.

Not every page needs every band. Cut any band that repeats another.

## Hero

- Optional **announcement pill** above the headline: one short line and an arrow, linking to the changelog or the new thing. Neutral chip, not a colour.
- **Headline:** 5–9 words, `text-4xl sm:text-6xl font-semibold`, tracking about `-0.03em`, `text-balance`. Says what it is and for whom, not an adjective.
- **Lede:** one sentence, `text-lg text-muted-foreground text-pretty`, max about 40rem wide.
- **Actions:** two at most. Primary is the neutral solid (`variant="default"`), secondary is `outline` or `ghost`. An install command (`CommandCopy`) may stand in for the primary on a developer page.
- **Visual:** the product itself. Either a row of live parts on quiet tiles (each tile names its part in the corner) or one composed app screen. Not a gradient blob, not a fake browser full of lorem ipsum.
- Centre the type for a library; left-align headline and lede with actions to the right for a product with a screenshot band below.
- Everything on the first screen paints on the first frame. An entrance stagger (motion.md › Entrances) may play, but nothing waits on it to be readable.

## Feature sections

- Lead with the argument on one side (held in place with `sticky`) and the list of capabilities reading down the other. Each capability: a title and one sentence.
- Show, don't describe: a live preview beats a paragraph. Text covers only what the preview can't show.
- Numbers lead when they are the point: set them large, labels small underneath.

## Pricing

- Two to four plan cards in one row; the recommended plan is raised (`shadow-raised`) and labelled, not coloured.
- Price in `text-3xl tabular-nums`, the term beside it in muted text ("one time", "per seat").
- Feature lists are short and parallel across cards; differences only. A comparison table goes below for detail.
- A cycle toggle (monthly / yearly) uses `SegmentedControl`; the price rolls (`DigitSwap`) when it changes.

## Docs and gallery pages

- Gallery cards: live preview and the name. The description is one line or none.
- Component page: title, one-sentence lede, live preview in a stage with viewport widths, install, usage, examples (title, preview, code, at most one "when to use" sentence each), API table, accessibility with a key table.
- "When to use / when not to use" boxes point at the right alternative by name.
- Mark tiers with a neutral outlined pill ("New", "Pro") beside the name.

## Copy

- Describe the job ("Picks a date or a range"), never the provenance.
- Ban stacked adjectives and colon lists. Cut any sentence the preview, title or API table already says.
- Buttons are verbs ("Get started", "Browse components"); links say where they go.
