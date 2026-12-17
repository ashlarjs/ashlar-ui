import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A feature moment where the panel should feel like it grows out of its button: alerts, invite, quick settings.",
    "A small form that belongs to one button.",
  ],
  whenNotToUse: [
    "Ordinary floating panels: use Popover, which is quicker and calmer.",
    "Lists of actions: use Menu.",
  ],
  accessibility: [
    "Same as Popover: a non-modal `dialog` named by its title, with focus moved inside on open. Opened on hover, focus stays where it was.",
    "Esc or a press outside closes it and focus returns to the trigger.",
    "With reduced motion the panel only fades.",
  ],
  usage: {
    imports: `import { MorphPopover, MorphPopoverContent, MorphPopoverTitle, MorphPopoverTrigger } from "@/components/ui/popover-morph"`,
    code: `<MorphPopover>
  <MorphPopoverTrigger>Alerts</MorphPopoverTrigger>
  <MorphPopoverContent>
    <MorphPopoverTitle>Deploy alerts</MorphPopoverTitle>
  </MorphPopoverContent>
</MorphPopover>`,
  },
  composition: `MorphPopover
├── MorphPopoverTrigger
└── MorphPopoverContent
    ├── MorphPopoverCloseButton
    ├── MorphPopoverHeader
    │   ├── MorphPopoverTitle
    │   └── MorphPopoverDescription
    └── MorphPopoverFooter
        └── MorphPopoverClose`,
  examples: [
    {
      id: "form",
      title: "Form",
    },
    {
      id: "placement",
      title: "Placement",
    },
    {
      id: "open-on-hover",
      title: "Open on Hover",
      description: "The panel grows out of the trigger while the pointer rests on it; a click keeps it open.",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "On open the panel's clip starts as the trigger's box and expands into the full card over 450ms, and the content settles in once it has mostly opened. Closing fades and scales toward the trigger.",
    },
  ],
  api: [
    {
      name: "MorphPopover",
      description: "Root.",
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
          type: `"top" | "bottom"`,
          default: `"bottom"`,
        },
        {
          name: "align",
          type: `"start" | "center" | "end"`,
          default: `"center"`,
        },
        {
          name: "sideOffset",
          type: "number",
          default: "8",
        },
        {
          name: "openOnHover",
          type: "boolean",
          default: "false",
          description: "Open while the pointer rests on the trigger and close shortly after it leaves trigger and panel. A press pins it open. Touch and keyboard still open it by press.",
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
      name: "MorphPopoverTrigger",
      description: "A raised card-coloured button the panel grows from.",
      extends: "Popover.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "MorphPopoverContent",
      description: "Portal and 288px panel.",
      extends: "Popover.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [
        {
          name: "triggerRadius",
          type: "number",
          default: "10",
          description: "Corner radius in px of the shape the panel starts from.",
        },
      ],
    },
    {
      name: "MorphPopoverHeader",
      extends: "div",
      props: [],
    },
    {
      name: "MorphPopoverTitle",
      extends: "Popover.Title",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "MorphPopoverDescription",
      extends: "Popover.Description",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "MorphPopoverFooter",
      extends: "div",
      props: [],
    },
    {
      name: "MorphPopoverClose",
      extends: "Popover.CloseButton",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
    {
      name: "MorphPopoverCloseButton",
      description: "Round × in the top-right corner.",
      extends: "Popover.CloseButton",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
  ],
} satisfies ComponentDoc;
