import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Showing that something is working where its duration is unknown.",
  ],
  whenNotToUse: [
    "Known progress: use `Progress`.",
    "Content that is loading: use `Skeleton` in its shape.",
    "A button that is submitting: use the button's own loading state.",
  ],
  accessibility: [
    '`role="status"` with the label "Loading" (change it with `label`).',
    "Under reduced motion moving parts fade instead of travel.",
  ],
  usage: {
    imports: `import { Loader } from "@/components/ui/loader"`,
    code: `<Loader variant="ring" />`,
  },
  examples: [{ id: "sizes", title: "Sizes and colour" }],
  api: [
    {
      name: "Loader",
      extends: "span",
      props: [
        {
          name: "variant",
          type: '"spinner" | "ring" | "dots" | "bars" | "pulse" | "ripple" | "orbit" | "typing"',
        },
        {
          name: "size",
          type: '"xs" | "sm" | "md" | "default" | "lg"',
        },
        {
          name: "speed",
          type: "number",
          description: "Multiplier on animation speed; 2 is twice as fast.",
        },
        {
          name: "label",
          type: "string",
          default: '"Loading"',
          description: "Announced to screen readers.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
