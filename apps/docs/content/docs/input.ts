import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Input } from "@/components/ui/input"`,
    code: `<Input type="email" placeholder="you@example.com" />`,
  },
  examples: [
    {
      id: "types",
      title: "Types",
    },
    {
      id: "file",
      title: "File",
    },
    {
      id: "disabled",
      title: "Disabled",
    },
    {
      id: "invalid",
      title: "Invalid",
    },
    {
      id: "with-button",
      title: "With Button",
    },
    {
      id: "sizes",
      title: "Sizes",
      description: "Match the size of the button beside it.",
    },
  ],
  notes: [
    {
      title: "Text size on phones",
      body: "Field text matches the control size on desktop and Android (13px at the default size), the same as the button beside it. The theme stylesheet globally raises text fields to 16px on iOS touch devices (`@supports (-webkit-touch-callout: none)`) so Safari never auto-zooms on focus, while keeping pinch zoom enabled.",
    },
  ],
  api: [
    {
      name: "Input",
      description:
        "Text field that takes any native `type`. It adds no props of its own.",
      extends: "Input",
      extendsHref: "https://kobalte.dev/docs/core/components/input",
      props: [
        {
          name: "size",
          type: `"xs" | "sm" | "default" | "lg"`,
          default: `"default"`,
          description:
            "Height 24 / 28 / 32 / 36px, the Button heights. Inside a sized `Field` it takes the field's size.",
        },
        {
          name: "htmlSize",
          type: "number",
          description: "The native `size` attribute (width in characters).",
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
