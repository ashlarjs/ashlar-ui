import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Any nested hierarchy readers open level by level: layers, categories, org charts, settings or workspaces.",
  ],
  whenNotToUse: [
    "Code or file explorers with file-type icons and declarative folder/file JSX: use [File Tree](/docs/file-tree) (built on TreeView).",
    "A flat list: use a list.",
    "Navigation between pages: use a sidebar.",
  ],
  accessibility: [
    "Follows the WAI-ARIA tree pattern: `tree`, `treeitem` and `group` with `aria-expanded` and `aria-level`.",
    "Up and Down move, Right opens or enters, Left closes or goes to the parent, Home and End jump, typing a letter finds a row.",
  ],
  keyboard: [
    { keys: "↓", action: "Moves to the next visible row." },
    { keys: "↑", action: "Moves to the previous visible row." },
    { keys: "→", action: "Opens a closed branch; on an open one, moves to its first child. Mirrored in right-to-left." },
    { keys: "←", action: "Closes an open branch; otherwise moves to the parent." },
    { keys: "Home", action: "Moves to the first row." },
    { keys: "End", action: "Moves to the last visible row." },
    { keys: "Enter", action: "Selects the row; on a branch, also toggles it." },
    { keys: "Space", action: "Selects the row." },
    { keys: "*", action: "Opens every sibling branch at this level." },
    { keys: "A–Z", action: "Moves to the next row starting with that letter." },
  ],
  rtl: true,
  usage: {
    imports: `import { TreeView, type TreeNode } from "@/components/ui/tree-view"`,
    code: `<TreeView aria-label="Files" items={items} defaultExpanded={["src"]} />`,
  },
  examples: [
    { id: "controlled", title: "Controlled", description: "Hold `expanded` and `selected` yourself to drive the tree from outside, here from buttons." },
    { id: "data-driven", title: "Built from flat data", description: "Most trees come from a flat list with parent ids. Build the nodes once and pass them in." },
    { id: "no-guides", title: "Without guides and with empty folders", description: "`guides={false}` drops the level lines. An open branch with no children shows `emptyText`." },
  ],
  api: [
    {
      name: "TreeView",
      props: [
        {
          name: "items",
          type: "TreeNode[]",
          required: true,
        },
        {
          name: "expanded",
          type: "string[]",
          description: "Controlled: the ids of the open branches.",
        },
        {
          name: "defaultExpanded",
          type: "string[]",
          description: "Uncontrolled: the branches open at the start.",
        },
        {
          name: "onExpandedChange",
          type: "(expanded: string[]) => void",
        },
        {
          name: "selected",
          type: "string | null",
          description:
            "Controlled: the id of the selected row, or null for none.",
        },
        {
          name: "defaultSelected",
          type: "string | null",
          description: "Uncontrolled: the row selected at the start.",
        },
        {
          name: "onSelect",
          type: "(id: string, node: TreeNode) => void",
          description: "A row was picked, by a click, Enter or Space.",
        },
        {
          name: "guides",
          type: "boolean",
          default: "true",
          description: "Thin vertical lines that show each level.",
        },
        {
          name: "emptyText",
          type: "string",
          default: '"Empty"',
          description: "Shown inside an open branch without children.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
