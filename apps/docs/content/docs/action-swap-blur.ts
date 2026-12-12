import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A button whose label flips between states: Copy → Copied, Follow → Following.",
  ],
  whenNotToUse: [
    "A loading/success flow: use StatefulButton.",
    "A persistent on/off setting: use Switch or Toggle.",
  ],
  accessibility: [
    "The new label is announced through a polite live region.",
    "Icon-only buttons take their name from the item's `ariaLabel`.",
  ],
  usage: {
    imports: "import { ActionSwapBlurButton } from \"@/components/ui/action-swap-blur\"",
    code: `<ActionSwapBlurButton resetAfter={1600} items={[
  { value: "copy", label: "Copy" },
  { value: "copied", label: "Copied" },
]} />`,
  },
  examples: [],
  api: [
    {
      name: "ActionSwapBlurButton",
      extends: "Button",
      props: [
        {
          name: "items",
          type: "{ value; label; icon?; ariaLabel? }[]",
        },
        {
          name: "value / defaultValue",
          type: "string",
        },
        {
          name: "onChange",
          type: "(value, item) => void",
        },
        {
          name: "cycle",
          type: "boolean",
          default: "true",
          description: "Advance to the next item on click.",
        },
        {
          name: "resetAfter",
          type: "number",
          description: "Return to the first item after this many ms.",
        },
        {
          name: "iconOnly",
          type: "boolean",
          description: "Defaults on for icon sizes.",
        },
      ],
    },
    {
      name: "ActionSwapBlurText",
      description: "Just the swapping label, keyed by `value`.",
      props: [
        {
          name: "value",
          type: "string",
        },
      ],
    },
    {
      name: "ActionSwapBlurIcon",
      props: [
        {
          name: "value",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
