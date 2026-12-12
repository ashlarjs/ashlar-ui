import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Showing a screenshot or a live demo as an app window on a marketing or docs page.",
  ],
  whenNotToUse: ["A real dialog: use `Dialog`.", "A plain card: use `Card`."],
  accessibility: [
    "The window dots are decoration and hidden from screen readers.",
  ],
  usage: {
    imports: `import { WindowFrame, WindowFrameBar, WindowFrameBody, WindowFrameTitle } from "@/components/ui/window-frame"`,
    code: `<WindowFrame>
  <WindowFrameBar><WindowFrameTitle>Preview</WindowFrameTitle></WindowFrameBar>
  <WindowFrameBody>…</WindowFrameBody>
</WindowFrame>`,
  },
  examples: [],
  api: [
    {
      name: "WindowFrame",
      props: [
        {
          name: "variant",
          type: '"solid" | "glass"',
          default: '"solid"',
        },
      ],
    },
    {
      name: "WindowFrameBar",
      props: [],
    },
    {
      name: "WindowFrameControls",
      props: [],
    },
    {
      name: "WindowFrameTitle",
      props: [],
    },
    {
      name: "WindowFrameActions",
      props: [],
    },
    {
      name: "WindowFrameBody",
      props: [],
    },
  ],
} satisfies ComponentDoc;
