import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A short form next to the button that asks for it: a rename, a budget, an invite.",
    "A few settings or an explanation that should stay close to what it is about.",
    "The base for your own floating panels: placement, outside press, Escape and focus come with it.",
  ],
  whenNotToUse: [
    "A list of actions or choices: use Menu, which adds menu roles and arrow keys.",
    "A preview on hover: use Hover Card.",
    "Something that needs a decision before anything else: use Dialog or Alert Dialog.",
    "A short status after an action: use Toast.",
  ],
  accessibility: [
    "The popup is a non-modal `dialog` named by `PopoverTitle` and described by `PopoverDescription`.",
    "The trigger gets `aria-haspopup`, `aria-expanded` and `aria-controls`.",
    "Opening moves focus into the popup; Esc or a press outside closes it and focus returns to the trigger.",
    "Pass `modal` to trap focus and block the page while it is open.",
  ],
  usage: {
    imports: `import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"`,
    code: `<Popover align="start">
  <PopoverTrigger as={Button} variant="secondary">Details</PopoverTrigger>
  <PopoverContent>
    <PopoverTitle>All caught up</PopoverTitle>
    <PopoverDescription>No new approvals.</PopoverDescription>
  </PopoverContent>
</Popover>`,
  },
  composition: `Popover
├── PopoverTrigger
└── PopoverContent
    ├── PopoverCloseButton
    ├── PopoverHeader
    │   ├── PopoverTitle
    │   └── PopoverDescription
    └── PopoverFooter
        └── PopoverClose`,
  examples: [
    {
      id: "sides",
      title: "Sides",
    },
    {
      id: "align",
      title: "Align",
    },
    {
      id: "open-on-hover",
      title: "Open on Hover",
      description: "Use for a glance that may lead to an action; a click keeps it open.",
    },
    {
      id: "controlled",
      title: "Controlled",
      description: "Use when the popover should close after a form submits.",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "The popup fades and scales from 98% out of its trigger, and leaves faster than it arrives. With reduced motion it appears at once.",
    },
    {
      title: "Placement",
      body: "Placement props live on `Popover`, because the primitive positions from the root.",
    },
  ],
  api: [
    {
      name: "Popover",
      description: "Root. Holds open state and placement.",
      extends: "Popover.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [
        {
          name: "open",
          type: "boolean",
          description: "Controlled open state.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Initial state when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Called when it opens or closes.",
        },
        {
          name: "side",
          type: `"top" | "bottom" | "left" | "right"`,
          default: `"bottom"`,
          description: "Where it opens; flips when the other side has more room.",
        },
        {
          name: "align",
          type: `"start" | "center" | "end"`,
          default: `"center"`,
          description: "Which edges of popup and trigger line up.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "8",
          description: "Gap to the trigger in px.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          description: "Shift along the aligned edge in px.",
        },
        {
          name: "modal",
          type: "boolean",
          default: "false",
          description: "Trap focus and block the page while open.",
        },
        {
          name: "openOnHover",
          type: "boolean",
          default: "false",
          description: "Open while the pointer rests on the trigger and close shortly after it leaves trigger and popup. A press pins it open. Touch and keyboard still open it by press.",
        },
        {
          name: "openDelay",
          type: "number",
          default: "150",
          description: "With `openOnHover`: ms the pointer rests on the trigger before it opens.",
        },
        {
          name: "closeDelay",
          type: "number",
          default: "300",
          description: "With `openOnHover`: ms it stays after the pointer leaves.",
        },
      ],
    },
    {
      name: "PopoverTrigger",
      description: "Re-export. Pass `as={Button}` to make a Button the trigger.",
      extends: "Popover.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "PopoverAnchor",
      description: "Re-export. Positions the popup against another element than the trigger.",
      extends: "Popover.Anchor",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "PopoverContent",
      description: "Portal and 256px-wide popup.",
      extends: "Popover.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
      dataAttributes: [
        {
          name: "data-expanded",
          description: "Present while open.",
        },
        {
          name: "data-closed",
          description: "Present while closing.",
        },
      ],
    },
    {
      name: "PopoverHeader",
      extends: "div",
      props: [],
    },
    {
      name: "PopoverTitle",
      extends: "Popover.Title",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "PopoverDescription",
      extends: "Popover.Description",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "PopoverFooter",
      description: "Right-aligned action row.",
      extends: "div",
      props: [],
    },
    {
      name: "PopoverClose",
      description: "Re-export. Closes the popover when pressed.",
      extends: "Popover.CloseButton",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "PopoverCloseButton",
      description: "Round × pinned to the top-right corner.",
      extends: "Popover.CloseButton",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [
        {
          name: "aria-label",
          type: "string",
          default: `"Close"`,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
