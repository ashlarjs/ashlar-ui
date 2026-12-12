import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A toolbar toggle whose label only matters once it is on, e.g. Notify me or Pinned.",
    "Chips with one secondary action (remove, copy, rename) that would clutter the row if always shown.",
  ],
  whenNotToUse: [
    "Actions people need to see without clicking: use a Button with a visible label.",
    "Several actions per chip: use a menu.",
    "A plain on/off setting in a form: use Switch.",
  ],
  accessibility: [
    "ExpandableButton is a toggle with `aria-expanded`; its name is the label even while the label is hidden.",
    "ExpandableChip's text is a button with `aria-expanded` and `aria-controls` pointing at the revealed action.",
    "The action has its own name (`actionLabel`). Escape tucks it away and returns focus to the chip.",
    "Under reduced motion the width snaps and the revealed part only fades.",
  ],
  usage: {
    imports: `import { ExpandableButton, ExpandableChip } from "@/components/ui/expandable-control"`,
    code: `<ExpandableButton icon={<BellIcon />} label="Notify me" />
<ExpandableChip label="Design" actionIcon={<XIcon />} actionLabel="Remove Design" onAction={remove} />`,
  },
  examples: [{ id: "chip-actions", title: "Chip actions", description: "Copy and rename instead of remove." }],
  api: [
    {
      name: "ExpandableButton",
      extends: "button",
      props: [
        { name: "icon", type: "JSX.Element", required: true, description: "Always visible." },
        { name: "label", type: "JSX.Element", required: true, description: "Revealed beside the icon when expanded." },
        { name: "expanded / defaultExpanded", type: "boolean", description: "Controlled or initial state." },
        { name: "onExpandedChange", type: "(expanded: boolean) => void", description: "Called on toggle." },
      ],
      dataAttributes: [{ name: "data-expanded", description: "Present while expanded (primary fill)." }],
    },
    {
      name: "ExpandableChip",
      props: [
        { name: "label", type: "JSX.Element", required: true, description: "The chip's text." },
        { name: "actionIcon", type: "JSX.Element", required: true, description: "Icon of the revealed action." },
        { name: "actionLabel", type: "string", required: true, description: "Accessible name of the action." },
        { name: "onAction", type: "() => void", description: "Runs the action." },
        { name: "collapseOnAction", type: "boolean", default: "true", description: "Collapse and refocus the chip afterwards." },
        { name: "actionTone", type: `"default" | "destructive"`, default: `"default"`, description: "Colour of the action." },
      ],
    },
  ],
} satisfies ComponentDoc;
