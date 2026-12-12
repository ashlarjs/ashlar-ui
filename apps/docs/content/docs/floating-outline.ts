import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Long articles, docs and reports where a full outline beside the text would crowd the layout, but readers still need to see where they are and jump between sections.",
  ],
  whenNotToUse: [
    "Layouts with room for a sidebar: use Outline, which keeps every heading readable without a hover. The two share the list and track, so a page can show Outline on wide screens and FloatingOutline below that.",
    "Pages with only a few headings: the rail adds noise.",
  ],
  accessibility: [
    "A `nav` landmark named by the title (\"On this page\" from the locale).",
    "The rail is one button with `aria-expanded` and `aria-controls`; the lines inside it are `aria-hidden`.",
    "Enter, Space or an arrow key on the rail opens the list and moves focus to the section being read. Arrows, Home and End move between entries, and Escape closes the list and returns focus to the rail.",
    "The entry being read carries `aria-current=\"location\"`. The closed panel is `inert`, so Tab never lands in it.",
    "Entries are real `#id` links.",
  ],
  usage: {
    imports: `import { FloatingOutline, type FloatingOutlineItem } from "@/components/ui/floating-outline"`,
    code: `const items: FloatingOutlineItem[] = [
  { id: "installation", title: "Installation", depth: 2 },
  { id: "usage", title: "Usage", depth: 2 },
  { id: "props", title: "Props", depth: 3 },
]

<FloatingOutline items={items} />`,
  },
  composition: `FloatingOutline      nav
  rail               button: one line per heading
  panel              title, reading progress, and Outline's list with its track`,
  examples: [
    {
      id: "press",
      title: "Open on press",
      description: "`openOn=\"press\"` ignores hover, for touch-first layouts. `side=\"start\"` puts the rail on the leading edge and mirrors in right-to-left pages.",
    },
    {
      id: "page",
      title: "On this page",
      description: "Pinned to the window, reading this page's own headings.",
    },
  ],
  notes: [
    {
      title: "The rail",
      body: "Each heading is a short line, shorter for deeper levels. The line for the section being read grows and turns solid, and the lines around it fade with distance, so the rail reads as a small map of the page with a lens over where you are. Lists over 24 headings pack the lines closer.",
    },
    {
      title: "Opening",
      body: "Under a mouse or pen, the panel opens after the pointer rests on the rail for `openDelay` (120ms) and closes `closeDelay` (260ms) after it leaves, with an invisible bridge over the gap so moving from the rail to the panel never closes it. Touch always needs a tap. A press outside, or focus leaving, closes it.",
    },
    {
      title: "Current section",
      body: "A heading is current once its top passes `activeLine` px from the top of the scroll area. Over the last screen of scroll the line slides to the bottom edge, so short sections at the end each become current in turn. A clicked entry holds while the page scrolls to it, so the rail doesn't march through every section on the way.",
    },
    {
      title: "Motion",
      body: "The panel grows out of the rail's side and settles; it leaves faster than it arrives. Inside it, the track's lit stretch springs between entries as in Outline. Under reduced motion the panel only fades, the track jumps, and choosing an entry doesn't smooth-scroll.",
    },
    {
      title: "Inside a container",
      body: "Pass the scroll container as `root` and `strategy=\"absolute\"`, and put both in a positioned box that doesn't scroll. On the window, a clicked entry also updates the URL hash.",
    },
  ],
  api: [
    {
      name: "FloatingOutline",
      extends: "nav",
      props: [
        { name: "items", type: "readonly FloatingOutlineItem[]", required: true, description: "`{ id, title, depth }`, with `depth` 2, 3 or 4 for an h2, h3 or h4." },
        { name: "title", type: "string", default: "`labels.onThisPage`", description: "The panel's heading and the rail's accessible name." },
        { name: "side", type: `"start" | "end"`, default: `"end"`, description: "Edge the rail sits on, in reading direction." },
        { name: "openOn", type: `"hover" | "press"`, default: `"hover"`, description: "Whether resting the pointer on the rail opens the panel, or only a press." },
        { name: "open", type: "boolean", description: "Controlled open state." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state when uncontrolled." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the panel opens or closes." },
        { name: "variant", type: `"section" | "range" | "progress"`, default: `"section"`, description: "What the panel's track lights, as in Outline." },
        { name: "track", type: `"stepped" | "line"`, default: `"stepped"`, description: "The panel's track shape, as in Outline." },
        { name: "activeLine", type: "number", default: "112", description: "Px from the top of the scroll area a heading must pass to become current." },
        { name: "root", type: "HTMLElement", description: "The scroll container holding the headings. Defaults to the window." },
        { name: "strategy", type: `"fixed" | "absolute"`, default: `"fixed"`, description: "Fixed to the viewport, or absolute inside a positioned box." },
        { name: "offset", type: "number", default: "16", description: "Gap from the edge in px." },
        { name: "openDelay", type: "number", default: "120", description: "Ms the pointer rests before the panel opens." },
        { name: "closeDelay", type: "number", default: "260", description: "Ms after the pointer leaves before the panel closes." },
      ],
    },
  ],
} satisfies ComponentDoc;
