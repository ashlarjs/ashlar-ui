import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Hiding secondary detail under one toggle, such as extra files or advanced options.",
  ],
  whenNotToUse: [
    "Several related sections: use `Accordion`.",
    "Content that should float over the page: use `Popover`.",
  ],
  accessibility: [
    "The trigger is a button with `aria-expanded` and `aria-controls` pointing at the panel.",
    "Enter and Space toggle it; the closed panel is removed from the tab order.",
  ],
  usage: {
    imports: `import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible"`,
    code: `<Collapsible>
  <CollapsibleTrigger chevron>Details</CollapsibleTrigger>
  <CollapsiblePanel>…</CollapsiblePanel>
</Collapsible>`,
  },
  examples: [],
  api: [
    {
      name: "NativeCollapsible",
      extends: "details",
      description: "Use the native disclosure for static pages that must work without JavaScript. Pass open to expand it initially.",
      props: [
        { name: "trigger", type: "JSX.Element", required: true, description: "Content of the summary row." },
        { name: "triggerClass", type: "string", description: "Classes for the summary row." },
        { name: "panelClass", type: "string", description: "Classes for the panel." },
      ],
    },
    {
      name: "Collapsible",
      extends: "div",
      props: [
        {
          name: "open",
          type: "boolean",
        },
        {
          name: "defaultOpen",
          type: "boolean",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
        },
        {
          name: "disabled",
          type: "boolean",
        },
        {
          name: "forceMount",
          type: "boolean",
          description: "Keep the panel in the DOM while closed.",
        },
      ],
    },
    {
      name: "CollapsibleTrigger",
      extends: "button",
      props: [
        {
          name: "chevron",
          type: "boolean",
          default: "true",
          description: "Show the rotating chevron at the end.",
        },
      ],
    },
    {
      name: "CollapsiblePanel",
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
