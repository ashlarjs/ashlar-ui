import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "FAQs and settings groups where readers open one section at a time.",
    "Long pages where most sections are skipped.",
  ],
  whenNotToUse: [
    "One toggle: use `Collapsible`.",
    "Switching between views of the same thing: use `Tabs`.",
  ],
  accessibility: [
    "Each trigger is a button inside a heading, with `aria-expanded` and `aria-controls`.",
    "Up and Down move between triggers, Home and End jump to the first and last.",
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the next trigger or focusable element." },
    { keys: "Enter", action: "Opens or closes the focused section." },
    { keys: "Space", action: "Opens or closes the focused section." },
    { keys: "↓", action: "Moves to the next trigger." },
    { keys: "↑", action: "Moves to the previous trigger." },
    { keys: "Home", action: "Moves to the first trigger." },
    { keys: "End", action: "Moves to the last trigger." },
  ],
  rtl: true,
  usage: {
    imports: `import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/ui/accordion"`,
    code: `<Accordion collapsible>
  <AccordionItem value="billing">
    <AccordionTrigger>When am I billed?</AccordionTrigger>
    <AccordionPanel>On the first of each month.</AccordionPanel>
  </AccordionItem>
</Accordion>`,
  },
  examples: [
    { id: "multiple", title: "Multiple and ghost" },
    { id: "icons", title: "Separated, with icons", description: "Give each trigger an `icon` and space the items apart for a settings page." },
    { id: "controlled", title: "Controlled", description: "Hold the open items with `value` and `onChange` to open them from elsewhere." },
  ],
  api: [
    {
      name: "Accordion",
      extends: "div",
      props: [
        {
          name: "variant",
          type: '"default" | "ghost"',
        },
        {
          name: "value",
          type: "string[]",
        },
        {
          name: "defaultValue",
          type: "string[]",
        },
        {
          name: "onChange",
          type: "(value: string[]) => void",
        },
        {
          name: "multiple",
          type: "boolean",
          description: "Let several items stay open.",
        },
        {
          name: "collapsible",
          type: "boolean",
          default: "true",
          description: "Let the open item close when it is the only one.",
        },
      ],
    },
    {
      name: "AccordionItem",
      extends: "div",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
        },
        {
          name: "disabled",
          type: "boolean",
        },
      ],
    },
    {
      name: "AccordionTrigger",
      extends: "button",
      props: [
        {
          name: "icon",
          type: "JSX.Element",
          description:
            "Leading icon; the panel content indents to the label when set.",
        },
      ],
    },
    {
      name: "AccordionPanel",
      extends: "div",
      props: [
        {
          name: "typeset",
          type: 'boolean | "docs" | "reading" | "chat"',
          description:
            "Turns prose styles back on for this panel's content inside a `typeset` container.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
