import { createSignal } from "solid-js";
import { FileIcon, FolderIcon, FolderOpenIcon } from "@ashlar-ui/ui/icons";
import { TreeView, type TreeNode } from "@ashlar-ui/ui/components/tree-view";

const folder = { icon: <FolderIcon />, openIcon: <FolderOpenIcon /> };
const ITEMS: TreeNode[] = [
  {
    id: "src",
    label: "src",
    ...folder,
    children: [
      { id: "components", label: "components", ...folder, children: [
        { id: "button", label: "button.tsx", icon: <FileIcon />, meta: "2 KB" },
        { id: "dialog", label: "dialog.tsx", icon: <FileIcon />, meta: "6 KB" },
      ] },
      { id: "lib", label: "lib", ...folder, children: [] },
      { id: "index", label: "index.ts", icon: <FileIcon />, meta: "1 KB" },
    ],
  },
  { id: "readme", label: "README.md", icon: <FileIcon /> },
  { id: "license", label: "LICENSE", icon: <FileIcon />, disabled: true },
];

export default function TreeViewDemo() {
  const [selected, setSelected] = createSignal<string | null>("button");
  return (
    <div class="flex w-72 flex-col gap-2">
      <TreeView aria-label="Files" items={ITEMS} defaultExpanded={["src", "components"]} selected={selected()} onSelect={setSelected} />
      <p class="px-2 text-ui-sm text-muted-foreground">Selected: {selected() ?? "none"}</p>
    </div>
  );
}
