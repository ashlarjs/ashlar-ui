import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "List a long page's headings beside the article so readers can jump between sections and see where they are.",
  ],
  whenNotToUse: [
    "Navigating between pages: use SidebarNav.",
    "Pages with two or three headings: the outline adds noise.",
  ],
  accessibility: [
    "A `nav` landmark named by the title (\"On this page\" from the locale).",
    "The entry being read carries `aria-current=\"location\"`, not only the lit track.",
    "Entries are plain `#id` links, so Tab reaches them and Enter jumps; the track is `aria-hidden`.",
    "Back to top stays in the DOM but is `inert` until the page has scrolled, so it never takes focus while hidden.",
  ],
  usage: {
    imports: `import { Outline, OutlinePopover, type OutlineItem } from "@/components/ui/outline"`,
    code: `const items: OutlineItem[] = [
  { id: "installation", title: "Installation", depth: 2 },
  { id: "usage", title: "Usage", depth: 2 },
  { id: "props", title: "Props", depth: 3 },
]

<aside class="sticky top-20 w-48 max-xl:hidden">
  <Outline items={items} />
</aside>
<OutlinePopover items={items} class="xl:hidden" />`,
  },
  composition: `Outline              nav: title, scrolling list with the track, Back to top
OutlinePopover       nav: a button with the current section, the same list in a popover
useActiveHeading     the id of the section being read`,
  examples: [
    {
      id: "variants",
      title: "Variants",
      description: "`section` marks one entry, `range` the entries on screen, `progress` the share of the page read.",
    },
    {
      id: "tracks",
      title: "Tracks",
      description: "`stepped` moves the track in for nested headings; `line` keeps one straight rail and nests by indent only.",
    },
    {
      id: "popover",
      title: "Popover",
      description: "Use below the breakpoint where the rail no longer fits, or on full-width pages. The ring shows how far the page has been read.",
    },
  ],
  notes: [
    {
      title: "Headings",
      body: "Items point at headings by `id`, so ids from rehype-slug or your own anchors both work. The list renders on the server; the track and the current section are measured after hydration.",
    },
    {
      title: "Current section",
      body: "A heading is current once its top passes `activeLine` (px from the top of the viewport) by 8px, and stays current until it moves back 8px, so a heading resting on the line never flickers. Over the last screen of scroll the line slides to the bottom edge, so short sections at the end each light up in turn. A clicked entry holds while the page scrolls to it. Set `activeLine` below your sticky header.",
    },
    {
      title: "Track",
      body: "The track lights one entry by default. `variant=\"range\"` lights everything from the current entry down to the last one still on screen, so the lit stretch matches what the page is showing. `variant=\"progress\"` lights a single travelling edge that follows `scrollY / (scrollHeight - clientHeight)`, so a long section moves it further than a short one.",
    },
    {
      title: "Motion",
      body: "The lit stretch of the track springs between entries; under reduced motion it moves without a transition. When the list scrolls, it moves only as far as the current entry needs and without animation, so it never fights the page scroll.",
    },
  ],
  api: [
    {
      name: "Outline",
      extends: "nav",
      props: [
        {
          name: "items",
          type: "readonly OutlineItem[]",
          required: true,
          description: "`{ id, title, depth }`, with `depth` 2, 3 or 4 for an h2, h3 or h4.",
        },
        {
          name: "title",
          type: "string | null",
          default: "`labels.onThisPage`",
          description: "Heading above the list; `null` hides it. The default comes from the locale.",
        },
        {
          name: "activeLine",
          type: "number",
          default: "112",
          description: "Px from the top of the viewport a heading must pass to become current.",
        },
        {
          name: "backToTop",
          type: "boolean",
          default: "true",
          description: "Shows the locale's `backToTop` link under the list after 320px of scrolling. The row and its divider fade in together; before that the row keeps its space but shows nothing.",
        },
        {
          name: "maxHeight",
          type: "string",
          default: `"calc(100svh - 6.5rem)"`,
          description: "Cap for the outline; the list scrolls inside it.",
        },
        {
          name: "variant",
          type: `"section" | "range" | "progress"`,
          default: `"section"`,
          description: "What the track lights. `section` marks the entry being read, `range` every entry the page is showing, `progress` the share of the page read.",
        },
        {
          name: "track",
          type: `"stepped" | "line"`,
          default: `"stepped"`,
          description: "The track's shape. `stepped` moves in for h3 and h4; `line` stays one straight rail and only the text indents.",
        },
      ],
    },
    {
      name: "OutlinePopover",
      extends: "nav",
      description: "The trigger fills the nav, so size it with `class`.",
      props: [
        {
          name: "items",
          type: "readonly OutlineItem[]",
          required: true,
          description: "Same as `Outline`.",
        },
        {
          name: "title",
          type: "string | null",
          default: "`labels.onThisPage`",
          description: "Button label before the current section. The default comes from the locale.",
        },
        {
          name: "activeLine",
          type: "number",
          default: "112",
          description: "Same as `Outline`.",
        },
        {
          name: "variant",
          type: `"section" | "range" | "progress"`,
          default: `"section"`,
          description: "Same as `Outline`.",
        },
        {
          name: "track",
          type: `"stepped" | "line"`,
          default: `"stepped"`,
          description: "Same as `Outline`.",
        },
        {
          name: "backToTop",
          type: "boolean",
          default: "true",
          description: "Back to top in the popover once the page has scrolled.",
        },
        {
          name: "presentation",
          type: '"header" | "floating"',
          description: "Attach below a full-width header or open a wider list below a small trigger. Both stay anchored while the page scrolls.",
        },
      ],
    },
    {
      name: "useActiveHeading",
      description: "`useActiveHeading(() => ids, { line })` returns an accessor for the id of the section being read.",
      props: [
        {
          name: "ids",
          type: "() => readonly string[]",
          required: true,
          description: "Heading ids in page order, as an accessor.",
        },
        {
          name: "line",
          type: "number",
          default: "112",
          description: "Px from the top of the viewport.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
