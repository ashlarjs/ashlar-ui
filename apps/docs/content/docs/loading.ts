import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A wait that deserves more character than the plain Spinner: an empty state, a splash, a long import",
    "Inside a button or a status line while work runs, next to text that says what is happening",
  ],
  whenNotToUse: [
    "Content still loading into a known layout: use the Skeleton",
    "Long work with measurable progress: use a progress bar",
    "Several indicators on one screen: pick one and reuse it so waiting looks the same everywhere",
  ],
  accessibility: [
    'Hidden from screen readers by default; pass `label` to make it a `role="status"` with that name',
    "Under `prefers-reduced-motion` every indicator stops and shows a still frame that still reads as loading",
    "Colour follows `currentColor`, so it inherits the text colour and its contrast",
  ],
  usage: {
    imports: `import { Ring } from "@/components/ui/loading"`,
    code: `<Ring size={20} label="Loading trades" />`,
  },
  examples: [
    {
      id: "customize",
      title: "Size, Colour and Speed",
      description:
        "`size` in px, any CSS `color`, `duration` for one cycle in ms, and `playState` to pause.",
    },
    {
      id: "variants",
      title: "Variants",
      description:
        "Some indicators take an extra prop: `cap` and `easing` on the rotating ones, `sweep`, `rows`, `origin` or `direction` on the grids and bars.",
    },
    {
      id: "in-button",
      title: "In a Button",
      description:
        "Disable the button and change its label while the action runs.",
    },
  ],
  api: [
    {
      name: "Every indicator",
      extends: "svg | div",
      props: [
        {
          name: "size",
          type: "number",
          default: "20",
          description: "Width and height in px.",
        },
        {
          name: "color",
          type: "string",
          default: "currentColor",
          description: "Any CSS colour.",
        },
        {
          name: "duration",
          type: "number",
          description: "One cycle in ms. Each indicator has its own default.",
        },
        {
          name: "playState",
          type: `"running" | "paused"`,
          default: `"running"`,
        },
        {
          name: "label",
          type: "string",
          description:
            "Announced as a status. Leave it out when text beside it already says what is happening.",
        },
        { name: "class", type: "string" },
      ],
    },
    {
      name: "Arc, Atom, Clock, Comet, Dual, Loop, Orbit, Radar, Ring, Snake, Trace",
      description: "The rotating indicators.",
      props: [
        {
          name: "easing",
          type: `"linear" | "ease-in-out" | "stacked"`,
          default: `"linear"`,
          description: "`stacked` layers a linear and an eased turn.",
        },
      ],
    },
    {
      name: "Arc, Cascade, Dual, Loop, Ring, Snake, Trace",
      description: "The stroked indicators.",
      props: [{ name: "cap", type: `"round" | "flat"`, default: `"round"` }],
    },
    {
      name: "Blocks",
      props: [
        {
          name: "sweep",
          type: `"diagonal" | "rows" | "columns"`,
          default: `"diagonal"`,
        },
      ],
    },
    {
      name: "Steps",
      props: [
        { name: "rows", type: `"single" | "double"`, default: `"single"` },
      ],
    },
    {
      name: "Wave",
      props: [
        { name: "origin", type: `"center" | "bottom"`, default: `"center"` },
      ],
    },
    {
      name: "Ripple",
      props: [{ name: "direction", type: `"out" | "in"`, default: `"out"` }],
    },
  ],
  notes: [
    {
      title: "Styles",
      body: 'The keyframes live in one static stylesheet, `styles/ashlar/loading.css`. Import it once next to the theme: `@import "./ashlar/loading.css";`.',
    },
  ],
} satisfies ComponentDoc;
