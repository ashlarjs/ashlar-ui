import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Related actions that belong together: pagination, view ranges, split buttons.",
    "Joining an input and a button into one control.",
  ],
  whenNotToUse: [
    "One choice among options that stays pressed: use ToggleGroup or SegmentedControl.",
    "Unrelated actions: space them with a gap instead.",
  ],
  accessibility: [
    "The group has `role=group`; give it an `aria-label` when its purpose isn't obvious from the buttons.",
    "Each child keeps its own focus ring, raised above its neighbours.",
  ],
  usage: {
    imports: "import { ButtonGroup } from \"@/components/ui/button-group\"",
    code: `<ButtonGroup>
  <Button variant="outline">Day</Button>
  <Button variant="outline">Week</Button>
</ButtonGroup>`,
  },
  composition: `ButtonGroup
├── Button / Input / ButtonGroupText
├── ButtonGroupSeparator
└── ButtonGroup (nested, spaced apart)`,
  examples: [
    {
      id: "with-input",
      title: "With Input",
    },
    {
      id: "vertical",
      title: "Vertical",
    },
  ],
  api: [
    {
      name: "ButtonGroup",
      extends: "div",
      props: [
        {
          name: "orientation",
          type: "\"horizontal\" | \"vertical\"",
          default: "\"horizontal\"",
        },
      ],
    },
    {
      name: "ButtonGroupText",
      extends: "div",
      description: "Static text or an icon on the well.",
      props: [],
    },
    {
      name: "ButtonGroupSeparator",
      extends: "div",
      props: [
        {
          name: "orientation",
          type: "\"horizontal\" | \"vertical\"",
          default: "\"vertical\"",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
