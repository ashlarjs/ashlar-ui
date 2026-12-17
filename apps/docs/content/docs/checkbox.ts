import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"`,
    code: `<Label>
  <Checkbox defaultChecked />
  Remember me
</Label>`,
  },
  examples: [
    {
      id: "with-description",
      title: "With Description",
    },
    {
      id: "controlled",
      title: "Controlled",
    },
    {
      id: "disabled",
      title: "Disabled",
    },
    {
      id: "task-list",
      title: "Task List",
    },
    {
      id: "sizes",
      title: "Sizes",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "Presses squish to 86% on an overshoot curve. With reduced motion the transitions and the squish are off.",
    },
    {
      title: "Keyboard",
      body: "Tab to focus and Space to toggle.",
    },
  ],
  api: [
    {
      name: "Checkbox",
      description: "An 18px box in an inset well. It adds no props of its own.",
      extends: "Checkbox.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/checkbox",
      props: [
        {
          name: "size",
          type: `"sm" | "default" | "lg"`,
          default: `"default"`,
          description:
            "Box 14 / 16 / 20px. Inside a sized `Field` it takes the field's size (`xs` maps to `sm`).",
        },
        {
          name: "checked",
          type: "boolean",
          description: "Controlled checked state.",
        },
        {
          name: "defaultChecked",
          type: "boolean",
          default: "false",
          description: "Checked state on first render.",
        },
        {
          name: "onCheckedChange",
          type: "(checked: boolean, details) => void",
          description: "Called when the box is toggled.",
        },
        {
          name: "indeterminate",
          type: "boolean",
          default: "false",
          description:
            "Shows a dash instead of the check, e.g. for a partly selected parent.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Dims the box and blocks interaction.",
        },
      ],
      dataAttributes: [
        {
          name: "data-size",
          description: "The resolved size.",
        },
        {
          name: "data-checked",
          description: "Present when checked (primary fill).",
        },
        {
          name: "data-indeterminate",
          description: "Present when indeterminate.",
        },
        {
          name: "data-disabled",
          description: "Present when disabled.",
        },
        {
          name: "data-invalid",
          description:
            "Present when invalid inside a Field (destructive ring).",
        },
      ],
    },
    {
      name: "CheckboxIndicator",
      description: "The checkbox's look without the control: no input, no focus, hidden from assistive tech. For rows that are themselves the control, such as a multiple-selection `List`.",
      props: [
        { name: "checked", type: "boolean" },
        { name: "indeterminate", type: "boolean" },
        { name: "disabled", type: "boolean" },
        { name: "size", type: `"sm" | "default" | "lg"`, default: `"default"` },
      ],
    },
  ],
} satisfies ComponentDoc;
