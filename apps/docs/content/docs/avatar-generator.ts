import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A profile-picture picker, or a playground for choosing generated avatar traits.",
  ],
  whenNotToUse: [
    "Showing an avatar: use `GeneratedAvatar` with the chosen traits.",
  ],
  accessibility: [
    "Every control is labelled; variations are buttons named by their seed.",
    "The download and copy buttons announce what they did.",
  ],
  usage: {
    imports: `import { AvatarGenerator } from "@/components/ui/avatar-generator"`,
    code: `<AvatarGenerator defaultSeed="ashlar" />`,
  },
  examples: [],
  notes: [
    {
      title: "shortcut",
      body: "Silhouette and expression use native selects and size a native range; swap them for `Select` and `Slider` when those land.",
    },
  ],
  api: [
    {
      name: "AvatarGenerator",
      extends: "div",
      props: [
        {
          name: "defaultSeed",
          type: "string",
        },
        {
          name: "defaultBackground",
          type: "AvatarBackdrop",
        },
        {
          name: "variant",
          type: '"default" | "ghost"',
          description:
            "`default`: two-layer card frame; `ghost`: transparent and borderless.",
        },
        {
          name: "onValueChange",
          type: "(state: AvatarGeneratorState) => void",
          description:
            "Called with the seed and overrides whenever they change; store it to draw the same avatar again.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
