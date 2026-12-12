# Blocks and templates

A **block** is one region built from library parts (a KPI row, a settings group, an inbox). A **template** is a whole screen of blocks inside an app shell. Both are compositions: if a part exists, use it; if a block needs a new part, build the part first.

## Composition rules

- Install as one file built only from library parts, so the buyer can edit every line. Sample data is generated in the file (a seeded generator) and replaced through a `data` prop.
- Export each page or region on its own (an `Overview` part) as well as the whole screen.
- Use container queries so it fits a preview frame, a split pane or a full page. Offer `frame="page" | "window"` for templates: `page` fills the viewport with a sticky sidebar and a mobile drawer, `window` is bounded.
- One `h1` per page; sections below use `h2`. The header shows where you are (a breadcrumb), so the page title is not repeated in a second header bar.
- Domain-specific sample data (orders, customers, runs, invoices) that looks real: names, dates relative to today, believable totals. Never lorem ipsum, never round numbers everywhere.

## Dashboard

- Order: page heading with the range control and one secondary action → KPI row → main chart with a side list → work table.
- **Page heading:** `text-xl font-semibold` title, one muted line saying what period it covers, actions at the end: a `SegmentedControl` range (7 / 30 / 90 days) and a secondary Export.
- **KPI row:** four `StatCard`s (two columns below `@xl`, four from `@4xl`). Label, value, delta chip against the previous period, a hint ("vs. previous 30 days"), a sparkline. Deltas that are bad when up (churn, refunds, latency) use `invert`. The range control re-cuts every number.
- **Main chart:** one series per card, two at most; area for a running total, bars for counts per period. Title and one line with the total; no legend for a single series. Fixed `height`, floating y-domain only when the range is narrow.
- **Side list:** ranked items with a muted index, name, secondary line and a right-aligned value with its share. Hairline dividers, no tracks.
- **Work table:** `DataTable` directly on the page, not inside a card (it brings its own frame). Search, one or two filters, sort by date descending, 6–12 rows per page, status as a soft badge.

## Settings

- A left rail of pages, then per page: a section title and grouped rows (`SettingsSection`). Each row has a label and one-line description on the start side and the control on the end side.
- Destructive actions sit in their own group at the bottom, with a confirmation dialog that names the thing.
- Save is per group in a footer band, or immediate with a toast for single toggles. Never both on one page.
- Plan, usage and billing show the current plan first, then usage meters with the limit, then invoices as a table. Usage colours only past a threshold.

## Inbox and activity

- Grouped by day with sticky day labels. Unread rows carry a dot and medium weight, not a colour fill.
- Row actions appear on hover and focus at the end of the row; the row keeps its height.
- Filters are tabs or a segmented control above the list (All, Mentions, Unread) with counts.

## Tables

- Numbers right-aligned and tabular; dates muted; the primary column grows.
- A person or company cell is name over email in muted text, or an avatar with the name.
- Status: soft badges (`success-soft`, `warning-soft`, `destructive-soft`, `outline` for neutral). Never a coloured row.
- Empty table: the table frame stays, with an `EmptyState` inside saying why and what to do.

## Empty states

- Icon, one-line title, one sentence, at most one action. Centred in the space the content would fill, at the same size, so the page doesn't jump when data arrives.
- The title says what's missing ("No orders yet"), the sentence says what makes it appear.

## Galleries and preview frames

- A template's gallery card shows a scaled, inert, `aria-hidden` render of the real thing, not a screenshot.
- Preview stages offer viewport widths (desktop, tablet, phone), light and dark, and a code view.
- Templates come with their pages working; pages the template leaves to you show an empty state that says so.
