import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A short status next to an item: `Filled`, `Running`, `Needs review`",
    'A category or tag that may link somewhere (`as="a"`)',
    "An unread or pending count with `count`",
  ],
  whenNotToUse: [
    "A sentence or a message: use an Alert or a toast",
    "A choice the user toggles: use a Toggle Group or Segmented Control",
  ],
  accessibility: [
    "Colour is never the only signal: the label carries the meaning, the tint reinforces it",
    "The `dot` and its pulse are hidden from screen readers; the pulse stops under reduced motion",
    'A `count` badge reads as a plain number: add context with `aria-label`, e.g. `"3 unread"`',
  ],
  usage: {
    imports: `import { Badge } from "@/components/ui/badge"`,
    code: `<Badge variant="success">Paid</Badge>`,
  },
  examples: [
    {
      id: "status",
      title: "Status and Counts",
      description:
        "Soft tints with a `dot` for statuses in dense rows, `live` for work in progress, and `count` for numbers.",
    },
    {
      id: "sizes",
      title: "Sizes",
    },
    {
      id: "with-icon",
      title: "With Icon",
      description:
        "Put an icon first when the badge marks a status or category.",
    },
    {
      id: "with-avatar",
      title: "With Avatar",
    },
    {
      id: "as-link",
      title: "As Link",
    },
  ],
  api: [
    {
      name: "Badge",
      extends: "span",
      props: [
        {
          name: "variant",
          type: `"chip" | "primary" | "success" | "warning" | "destructive" | "outline" | "info" | "success-soft" | "warning-soft" | "destructive-soft"`,
          default: `"chip"`,
          description:
            "Visual style. `chip` uses a soft neutral fill, `primary` and status variants use solid fills, `outline` draws a hairline border, and `info` and the `-soft` variants are pale status tints.",
        },
        {
          name: "size",
          type: `"default" | "sm"`,
          default: `"default"`,
          description:
            "Height, padding and text size. `default` is 24px tall and `sm` 20px; icons are 14px, or 12px at `sm`.",
        },
        {
          name: "as",
          type: "ValidComponent",
          default: `"span"`,
          description:
            'Render as another element or component, e.g. `"a"` with `href` for a link chip.',
        },
        {
          name: "dot",
          type: "boolean",
          description: "A small dot in the text colour before the label.",
        },
        {
          name: "live",
          type: "boolean",
          description:
            "The dot pulses softly, for running and live states. Implies `dot`.",
        },
        {
          name: "count",
          type: "number",
          description: "Makes it a round count: the number replaces the label.",
        },
        {
          name: "max",
          type: "number",
          default: "99",
          description:
            "The highest count shown in full; above it the badge reads `max+`.",
        },
      ],
    },
    {
      name: "BadgeAvatar",
      description:
        "Small round mark at the start of a badge, e.g. a vendor initial.",
      extends: "span",
      props: [],
    },
    {
      name: "badgeVariants",
      description:
        "The `cva` function behind `Badge`, for styling other elements like a badge.",
      props: [
        {
          name: "variant",
          type: "same as Badge",
        },
        {
          name: "size",
          type: "same as Badge",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
