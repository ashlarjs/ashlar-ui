import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "An input with an icon, a unit, a prefix or suffix, a keyboard hint or a small action inside its well.",
    "A chat composer: a textarea with a toolbar under it.",
  ],
  whenNotToUse: [
    "A plain field: use Input.",
    "Buttons beside the field rather than inside it: use ButtonGroup.",
  ],
  accessibility: [
    "Clicking an addon focuses the input.",
    "Addon text is not part of the input's name: label the input itself (`aria-label` or a Field).",
  ],
  usage: {
    imports: "import { InputGroup, InputGroupAddon, InputGroupInput } from \"@/components/ui/input-group\"",
    code: `<InputGroup>
  <InputGroupAddon><SearchIcon /></InputGroupAddon>
  <InputGroupInput placeholder="Search" />
</InputGroup>`,
  },
  composition: `InputGroup
├── InputGroupAddon
│   ├── InputGroupText / icon / Kbd
│   └── InputGroupButton
└── InputGroupInput / InputGroupTextarea`,
  examples: [
    {
      id: "text",
      title: "Prefix and Suffix",
    },
    {
      id: "textarea",
      title: "Textarea",
      description: "A composer with a counter and a send button.",
    },
  ],
  api: [
    {
      name: "InputGroup",
      extends: "div",
      props: [
        {
          name: "size",
          type: "\"xs\" | \"sm\" | \"default\" | \"lg\"",
          description: "Sizes the well and the controls inside.",
        },
      ],
    },
    {
      name: "InputGroupAddon",
      extends: "div",
      props: [
        {
          name: "align",
          type: "\"inline-start\" | \"inline-end\" | \"block-start\" | \"block-end\"",
          default: "\"inline-start\"",
        },
      ],
    },
    {
      name: "InputGroupInput",
      extends: "input",
      props: [],
    },
    {
      name: "InputGroupTextarea",
      extends: "textarea",
      props: [],
    },
    {
      name: "InputGroupText",
      extends: "span",
      props: [],
    },
    {
      name: "InputGroupButton",
      extends: "Button",
      description: "A compact ghost button concentric with the well.",
      props: [],
    },
  ],
} satisfies ComponentDoc;
