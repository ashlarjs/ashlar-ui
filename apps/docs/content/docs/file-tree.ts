import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Show a project's files and folders so people can browse and open them: a code viewer, a template picker, an upload preview.",
  ],
  whenNotToUse: [
    "Site navigation between pages: use SidebarNav.",
    "General hierarchies that aren't files (categories, layers, org charts): use [Tree View](/docs/tree-view), which FileTree is built on.",
  ],
  accessibility: [
    "WAI-ARIA tree pattern: `role=\"tree\"` with `treeitem` rows carrying level, position, set size, selected and expanded.",
    "One row is tabbable; arrows move, Right opens or enters a folder, Left closes or goes to the parent, Home/End jump, `*` opens every sibling folder, and typing a name jumps to it.",
    "Enter or Space opens a file or toggles a folder; disabled rows stay focusable but do nothing.",
    "Guides, elbows and icons are `aria-hidden`; the selected row uses the neutral active fill, not colour alone.",
  ],
  usage: {
    imports: `import { FileTree, FileTreeFile, FileTreeFolder } from "@/components/ui/file-tree"`,
    code: `<FileTree defaultExpanded={["app"]}>
  <FileTreeFolder name="app">
    <FileTreeFile name="page.tsx" />
  </FileTreeFolder>
  <FileTreeFile name="package.json" />
</FileTree>`,
  },
  composition: `FileTree
├── FileTreeFolder
│   ├── FileTreeFolder
│   └── FileTreeFile
└── FileTreeFile`,
  examples: [
    {
      id: "explicit-values",
      title: "Explicit Values",
    },
    {
      id: "items",
      title: "From Data",
    },
    {
      id: "controlled-expanded",
      title: "Controlled Expanded",
    },
    {
      id: "open-file",
      title: "Open File and Icons",
    },
  ],
  notes: [
    {
      title: "Keyboard",
      body: "Follows the WAI-ARIA tree pattern. ↑ / ↓ move, → opens a folder or enters it, ← closes it or goes to the parent, Home / End jump, Enter or Space activates, `*` expands every sibling folder, and typing jumps to the next matching name.",
    },
    {
      title: "Values",
      body: "A node without `value` uses its path from the root: `app` for a top-level folder, `app/page.tsx` for a file in it. `defaultExpanded`, `value` and `onValueChange` all use these paths. Two nodes with the same value log a warning in development.",
    },
    {
      title: "Icons",
      body: "Folders show an open or closed folder after the chevron. A file gets its icon and tint from its extension, and an unknown extension gets a plain file. `getFileKind(name)` returns the same icon and tint for use elsewhere.",
    },
    {
      title: "Surface",
      body: "The tree takes the background it sits on and nothing animates. Use `variant=\"card\"` for a raised card, or `size=\"sm\"` inside an editor.",
    },
  ],
  api: [
    {
      name: "FileTree",
      description: "The tree. Reads its `FileTreeFolder` / `FileTreeFile` children (or `items`) into one keyboard-navigable list.",
      extends: "div",
      props: [
        {
          name: "items",
          type: "FileTreeItem[]",
          description: "Data alternative to declarative children; `value` is optional as on the parts.",
        },
        {
          name: "value",
          type: "string | null",
          description: "Controlled selected node.",
        },
        {
          name: "defaultValue",
          type: "string | null",
          default: "null",
          description: "Initial selection when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: string, node: FileTreeNode) => void",
          description: "Called when a node is selected.",
        },
        {
          name: "expanded",
          type: "string[]",
          description: "Controlled open folder values.",
        },
        {
          name: "defaultExpanded",
          type: "string[]",
          default: "[]",
          description: "Folders open on first render.",
        },
        {
          name: "onExpandedChange",
          type: "(expanded: string[]) => void",
          description: "Called when folders open or close.",
        },
        {
          name: "onOpenFile",
          type: "(node: FileTreeNode) => void",
          description: "Called when a file (not a folder) is activated with Enter or a click.",
        },
        {
          name: "indent",
          type: "number",
          default: "20",
          description: "Indent per level, px; 12 at `size=\"sm\"`.",
        },
        {
          name: "size",
          type: `"default" | "sm"`,
          default: `"default"`,
          description: "32px rounded rows, or 24px editor-density rows.",
        },
        {
          name: "variant",
          type: `"default" | "ghost" | "card"`,
          default: `"default"`,
          description: "Parent's background, or a raised card.",
        },
        {
          name: "label",
          type: "string",
          default: `"Files"`,
          description: "Accessible name of the tree.",
        },
      ],
      dataAttributes: [
        {
          name: "data-type",
          description: "`file` or `folder`, on each row.",
        },
        {
          name: "data-selected",
          description: "On the selected row.",
        },
      ],
    },
    {
      name: "FileTreeFolder",
      description: "Declarative folder; renders nothing on its own. Nest folders and files inside it.",
      props: [
        {
          name: "value",
          type: "string",
          default: "path (`parent/name`)",
          description: "Unique id. Defaults to the path from the root.",
        },
        {
          name: "name",
          type: "string",
          required: true,
          description: "Label; also used for typeahead.",
        },
        {
          name: "icon",
          type: "JSX.Element",
          description: "Replaces the folder icon next to the chevron.",
        },
        {
          name: "meta",
          type: "JSX.Element",
          description: "Trailing content (status dot, size, badge).",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Dim it and ignore activation.",
        },
        {
          name: "class",
          type: "string",
          description: "Class for the row.",
        },
      ],
    },
    {
      name: "FileTreeFile",
      description: "Declarative file; renders nothing on its own. Same props as `FileTreeFolder`, without children.",
      props: [],
    },
    {
      name: "FileTreeNode",
      description: "A resolved entry, as passed to `onValueChange` and `onOpenFile`: the folder props with a required `value`, plus `type: \"file\" | \"folder\"` and `children?: FileTreeNode[]`. `FileTreeItem` is the input form for `items`, with `value` optional.",
      props: [],
    },
  ],
} satisfies ComponentDoc;
