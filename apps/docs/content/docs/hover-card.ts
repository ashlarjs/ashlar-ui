import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A peek at what a name or link points to without leaving the page: a person, a file, a pull request.",
    "Mentions in feeds, logs and tables, where the full page is one click away.",
  ],
  whenNotToUse: [
    "The name of an icon button or a short hint: use Tooltip.",
    "Anything people must act on, or a form: use Popover, which opens on a press.",
    "Information that only lives in the card: touch screens never show it.",
  ],
  accessibility: [
    "The trigger stays an ordinary link: its name, role and Enter are untouched.",
    "Keyboard focus on the trigger opens the card like hovering does.",
    "Esc closes it. Treat it as a preview: what it shows must also be on the page the link opens.",
  ],
  usage: {
    imports: `import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"`,
    code: `<HoverCard>
  <HoverCardTrigger href="/people/mira">@mira</HoverCardTrigger>
  <HoverCardContent>Mira Chen · Design systems</HoverCardContent>
</HoverCard>`,
  },
  composition: `HoverCard
├── HoverCardTrigger
└── HoverCardContent`,
  examples: [
    {
      id: "sides",
      title: "Sides",
    },
  ],
  notes: [
    {
      title: "Timing",
      body: "It opens after the pointer rests for 600ms, so passing over a list opens nothing, and stays 300ms after it leaves so the pointer can move into the card.",
    },
  ],
  api: [
    {
      name: "HoverCard",
      description: "Root. Holds timing and placement.",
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
          name: "openDelay",
          type: "number",
          default: "600",
        },
        {
          name: "closeDelay",
          type: "number",
          default: "300",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Never opens.",
        },
      ],
    },
    {
      name: "HoverCardTrigger",
      description: "The link that opens the card.",
      extends: "Popover.Anchor",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [
        {
          name: "variant",
          type: `"link" | "plain"`,
          default: `"link"`,
          description: "`plain` drops the link styling, for a custom element passed as `as`.",
        },
      ],
    },
    {
      name: "HoverCardContent",
      description: "Portal and 288px card.",
      extends: "Popover.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/popover",
      props: [],
    },
  ],
} satisfies ComponentDoc;
