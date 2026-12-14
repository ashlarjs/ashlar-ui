import { createSignal } from "solid-js";
import { FileIcon, FileTextIcon, FolderIcon, FolderOpenIcon, ImageIcon } from "@ashlar-ui/ui/icons";
import { Button } from "@ashlar-ui/ui/components/button";
import { TreeView, type TreeNode } from "@ashlar-ui/ui/components/tree-view";

// A function, not one shared object: a JSX node can only be in one place.
const folder = () => ({ icon: <FolderIcon />, openIcon: <FolderOpenIcon /> });

export default function TreeViewControlled() {
  const ITEMS: TreeNode[] = [
    { id: "app", label: "app", ...folder(), children: [
      { id: "routes", label: "routes", ...folder(), children: [
        { id: "index", label: "index.tsx", icon: <FileIcon /> },
        { id: "settings", label: "settings.tsx", icon: <FileIcon /> },
      ] },
      { id: "entry", label: "entry.tsx", icon: <FileIcon /> },
    ] },
    { id: "public", label: "public", ...folder(), children: [{ id: "favicon", label: "favicon.svg", icon: <ImageIcon /> }] },
    { id: "pkg", label: "package.json", icon: <FileTextIcon /> },
  ];
  const [expanded, setExpanded] = createSignal<string[]>(["app"]);
  const [selected, setSelected] = createSignal<string | null>("entry");
  return (
    <div class="flex w-72 flex-col gap-3">
      <div class="flex gap-1.5">
        <Button size="xs" variant="secondary" onClick={() => setExpanded(["app", "routes", "public"])}>Expand all</Button>
        <Button size="xs" variant="secondary" onClick={() => setExpanded([])}>Collapse all</Button>
        <Button size="xs" variant="ghost" onClick={() => { setExpanded(["app", "routes"]); setSelected("settings"); }}>Reveal settings</Button>
      </div>
      <TreeView aria-label="Project" items={ITEMS} expanded={expanded()} onExpandedChange={setExpanded} selected={selected()} onSelect={setSelected} />
      <p class="px-2 text-ui-sm text-muted-foreground">Open: {expanded().join(", ") || "none"}</p>
    </div>
  );
}
