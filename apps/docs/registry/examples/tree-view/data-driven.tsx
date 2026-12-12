import { createMemo } from "solid-js";
import { TreeView, type TreeNode } from "@ashlar-ui/ui/components/tree-view";

const ROWS = [
  { id: "eng", parent: null, name: "Engineering", count: 42 },
  { id: "web", parent: "eng", name: "Web", count: 14 },
  { id: "api", parent: "eng", name: "API", count: 11 },
  { id: "infra", parent: "eng", name: "Infrastructure", count: 9 },
  { id: "design", parent: null, name: "Design", count: 8 },
  { id: "brand", parent: "design", name: "Brand", count: 3 },
  { id: "product", parent: "design", name: "Product design", count: 5 },
  { id: "ops", parent: null, name: "Operations", count: 6 },
];

function toTree(rows: typeof ROWS, parent: string | null = null): TreeNode[] {
  return rows
    .filter((r) => r.parent === parent)
    .map((r) => {
      const children = toTree(rows, r.id);
      return { id: r.id, label: r.name, meta: String(r.count), children: children.length ? children : undefined };
    });
}

export default function TreeViewDataDriven() {
  const items = createMemo(() => toTree(ROWS));
  return <TreeView aria-label="Teams" class="w-72" items={items()} defaultExpanded={["eng"]} defaultSelected="web" />;
}
