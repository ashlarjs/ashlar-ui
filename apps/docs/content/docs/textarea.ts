import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Textarea } from "@/components/ui/textarea"`,
    code: `<Textarea placeholder="Anything the agent should know?" />`,
  },
  examples: [
    {
      id: "disabled",
      title: "Disabled",
    },
    {
      id: "invalid",
      title: "Invalid",
    },
    {
      id: "with-counter",
      title: "With Counter",
    },
    {
      id: "with-button",
      title: "With Button",
      description: "Use for short forms that submit straight from the field.",
    },
    {
      id: "sizes",
      title: "Sizes",
    },
  ],
  notes: [
    {
      title: "Auto height",
      body: "The field uses `field-sizing: content`, so it grows with its text from an 80px minimum in browsers that support it.",
    },
    {
      title: "Text size on phones",
      body: "Text matches Input on every screen. The theme stylesheet globally raises text fields to 16px on iOS touch devices (`@supports (-webkit-touch-callout: none)`) so Safari never auto-zooms on focus.",
    },
  ],
  api: [
    {
      name: "Textarea",
      description: "Multi-line text field. It adds no props of its own.",
      extends: "textarea",
      props: [
        {
          name: "size",
          type: `"xs" | "sm" | "default" | "lg"`,
          default: `"default"`,
          description:
            "Padding, minimum height (48 / 56 / 64 / 80px) and text size, matching Input. Inside a sized `Field` it takes the field's size.",
        },
      ],
      dataAttributes: [
        {
          name: "data-size",
          description: "The resolved size.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
