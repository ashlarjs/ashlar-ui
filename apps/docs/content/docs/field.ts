import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Any control that needs a visible label, a hint and an error message wired to it.",
    "Forms that mix inputs, selects and pickers: every label, hint and error sits at the same distance.",
    "Sizing a whole row of controls at once with `size`.",
  ],
  whenNotToUse: [
    "A single checkbox or switch: give it its own `label` and `description` (Checkbox, Switch).",
    "Grouping several fields under one heading: use a `<fieldset>` with a `<legend>`.",
  ],
  accessibility: [
    "`FieldLabel` is a `<label>` whose `for` points at the control, so clicking it focuses the control.",
    "`FieldDescription` and, while `invalid`, `FieldError` are linked to the control with `aria-describedby`.",
    "`invalid` sets `aria-invalid` on the control; the error is announced politely as it appears.",
    "A required field shows an asterisk hidden from screen readers, and the control gets `required`.",
  ],
  usage: {
    imports: `import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"`,
    code: `<Field invalid={!!error()}>
  <FieldLabel>Email</FieldLabel>
  <Input type="email" />
  <FieldDescription>We never share it.</FieldDescription>
  <FieldError>{error()}</FieldError>
</Field>`,
  },
  composition: `FieldGroup
└── Field
    ├── FieldLabel (or FieldLabelRow)
    ├── Input / Textarea / Select / FieldControl
    ├── FieldDescription
    └── FieldError`,
  examples: [
    { id: "sizes", title: "Sizes" },
    { id: "textarea", title: "Textarea", description: "An optional field with a live character count." },
  ],
  notes: [
    {
      title: "Validation",
      body: "Validate however you like and pass the message to `FieldError`. Inside a `Field` it rises in while the field is `invalid` and has a message, so it can stay in the markup; otherwise it renders nothing.",
    },
  ],
  api: [
    {
      name: "Field",
      extends: "div",
      props: [
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, description: "Sizes the label and every control inside. A control's own `size` wins." },
        { name: "invalid", type: "boolean", description: "Marks the control invalid and links the error to it." },
        { name: "disabled", type: "boolean", description: "Disables the control and dims the label." },
        { name: "required", type: "boolean", description: "Adds `required` to the control and an asterisk to the label." },
        { name: "controlId", type: "string", description: "The control's id. Generated when omitted." },
      ],
      dataAttributes: [
        { name: "data-invalid", description: "Present while invalid." },
        { name: "data-disabled", description: "Present while disabled." },
      ],
    },
    { name: "FieldLabel", extends: "label", props: [{ name: "optional", type: "boolean", description: "Shows a quiet “Optional” after the text." }] },
    { name: "FieldControl", description: "Wires any other control into the field.", props: [{ name: "as", type: "ValidComponent", required: true, description: "The control to render, e.g. `Textarea`." }] },
    { name: "FieldDescription", extends: "p", props: [] },
    { name: "FieldError", extends: "p", props: [{ name: "children", type: "JSX.Element", description: "The message. Collapsed while empty." }] },
    { name: "FieldLabelRow", extends: "div", description: "A label with something at the end, e.g. a link.", props: [] },
    { name: "FieldGroup", extends: "div", description: "Stacks fields 16px apart.", props: [] },
    { name: "useFieldControl", description: "Returns `id`, `aria-describedby`, `aria-invalid`, `disabled` and `required` for a custom control to spread.", props: [] },
  ],
} satisfies ComponentDoc;
