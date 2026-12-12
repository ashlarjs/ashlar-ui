import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Switch } from "@/components/ui/switch"`,
    code: "<Switch defaultChecked />",
  },
  examples: [
    {
      id: "async",
      title: "Saving",
      description:
        "Flips right away when `onCheckedChange` returns a Promise and shakes back on error.",
    },
    {
      id: "icons",
      title: "Track Icons",
      description:
        "Adds a check and ring inside the track so state does not rely on colour.",
    },
    {
      id: "controlled",
      title: "Controlled",
    },
    {
      id: "with-description",
      title: "With Description",
    },
    {
      id: "disabled",
      title: "Disabled",
    },
    {
      id: "read-only",
      title: "Read Only",
    },
    {
      id: "sizes",
      title: "Sizes",
    },
  ],
  notes: [
    {
      title: "Motion and Drag",
      body: "Pressing stretches the thumb, releasing slides it over 300ms with an overshoot curve, and dragging past the midpoint toggles it in either LTR or RTL.",
    },
    {
      title: "Async Saving",
      body: "Return a Promise from `onCheckedChange` to flip optimistically and block extra clicks while pending. A spinner appears after 400ms; rejection restores the previous value and shakes.",
    },
    {
      title: "Keyboard",
      body: '`Space` and `Enter` toggle the focused switch. It renders `role="switch"` with a hidden checkbox, so it works inside forms with `name`.',
    },
  ],
  api: [
    {
      name: "Switch",
      description: "Track and thumb in one part.",
      extends: "Switch.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/switch",
      props: [
        {
          name: "size",
          type: `"sm" | "default" | "lg"`,
          default: `"default"`,
          description:
            "Track 28×16 / 36×20 / 44×24px. Inside a sized `Field` it takes the field's size (`xs` maps to `sm`).",
        },
        {
          name: "icons",
          type: "boolean",
          default: "false",
          description: "Render a check and ring inside the track.",
        },
        {
          name: "checked",
          type: "boolean",
          description: "Controlled state.",
        },
        {
          name: "defaultChecked",
          type: "boolean",
          default: "false",
          description: "Initial state when uncontrolled.",
        },
        {
          name: "onCheckedChange",
          type: "(checked: boolean, eventDetails) => unknown",
          description:
            "Called when toggled. Return a Promise to enable optimistic pending state.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Dims the switch and blocks interaction.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description: "Focusable but can't be toggled.",
        },
        {
          name: "name",
          type: "string",
          description: "Submits the value with a form.",
        },
      ],
      dataAttributes: [
        {
          name: "data-size",
          description: "The resolved size.",
        },
        {
          name: "data-checked",
          description: "Present when on.",
        },
        {
          name: "data-unchecked",
          description: "Present when off.",
        },
        {
          name: "data-disabled",
          description: "Present when disabled.",
        },
        {
          name: "data-dragging",
          description: "Present while dragging the thumb.",
        },
        {
          name: "data-pending",
          description:
            "Present while an async `onCheckedChange` Promise is pending.",
        },
        {
          name: "data-shake",
          description: "Present briefly after an async change rejects.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
