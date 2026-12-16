import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Related actions that belong together: a message toolbar, pagination, a split button.",
    "Joining an input and a button into one control.",
  ],
  whenNotToUse: [
    "One choice among options that stays pressed: use ToggleGroup or SegmentedControl.",
    "Unrelated actions: space them with a gap instead.",
  ],
  accessibility: [
    "The group has `role=group`; give it an `aria-label` when its purpose isn't obvious from the buttons.",
    "Each child keeps its own focus ring, raised above its neighbours.",
    "Icon-only buttons need an `aria-label`; a split button's menu trigger names what it chooses (\"Choose merge method\"), not just \"More\".",
  ],
  usage: {
    imports: "import { ButtonGroup } from \"@/components/ui/button-group\"",
    code: `<ButtonGroup aria-label="Message actions">
  <Button variant="outline">Archive</Button>
  <Button variant="outline">Report</Button>
</ButtonGroup>`,
  },
  composition: `ButtonGroup
├── Button / MenuTrigger / Input / ButtonGroupText
├── ButtonGroupSeparator (between filled buttons)
└── ButtonGroup (nested: spaced apart, corners kept)`,
  examples: [
    {
      id: "split-button",
      title: "Split Button",
      description: "A filled action with a menu of alternatives. The separator keeps the two halves apart, and the main button's label follows the pick.",
    },
    {
      id: "with-input",
      title: "With Input",
      description: "Put a prefix inside an InputGroup so it shares the field's surface, then attach the button.",
    },
    {
      id: "sizes",
      title: "Sizes",
      description: "Give every child the same size; the group's corners follow it.",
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
      description: "A hairline between filled buttons that would otherwise touch. Outline groups draw their own dividers.",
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
