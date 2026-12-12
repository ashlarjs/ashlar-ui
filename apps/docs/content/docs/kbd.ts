import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Kbd, KbdGroup } from "@/components/ui/kbd"`,
    code: `<KbdGroup>
  <Kbd>⌘</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>`,
  },
  examples: [
    {
      id: "sizes",
      title: "Sizes",
    },
    {
      id: "in-button",
      title: "In a Button",
    },
    {
      id: "keys",
      title: "Named keys",
      description:
        "`keys` draws modifiers for the reader's platform and spells them out for screen readers.",
    },
  ],
  notes: [
    {
      title: "Tooltips",
      body: "`TooltipKbd` is a small `Kbd` on the tooltip's own fill, so shortcuts read the same in tooltips, menus and buttons.",
    },
  ],
  api: [
    {
      name: "Kbd",
      extends: "kbd",
      props: [
        {
          name: "size",
          type: `"sm" | "default" | "lg"`,
          description: "Key height (16 / 20 / 24px).",
          default: `"default"`,
        },
        {
          name: "keys",
          type: "string | string[]",
          description:
            'Named keys such as `["mod", "K"]`. `mod` is ⌘ on a Mac and Ctrl elsewhere; screen readers hear the spelled-out names.',
        },
        {
          name: "platform",
          type: `"mac" | "other"`,
          description:
            "Draw the keys for a Mac or for Windows and Linux. Detected when left out.",
        },
      ],
    },
    {
      name: "KbdGroup",
      description: "Keys pressed together or in sequence.",
      extends: "kbd",
      props: [],
    },
  ],
} satisfies ComponentDoc;
