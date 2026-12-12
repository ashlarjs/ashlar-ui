import { createSignal } from "solid-js";
import { TagGroup, type TagItem } from "@ashlar-ui/ui/components/tag-group";

const STATUSES: TagItem[] = [
  { id: "open", label: "Open" },
  { id: "progress", label: "In progress" },
  { id: "review", label: "In review" },
  { id: "done", label: "Done" },
  { id: "archived", label: "Archived", disabled: true },
];

export default function TagGroupDemo() {
  const [selected, setSelected] = createSignal(["open", "progress"]);
  return (
    <div class="flex flex-col items-start gap-3">
      <TagGroup aria-label="Status" selectionMode="multiple" items={STATUSES} selected={selected()} onSelectedChange={setSelected} />
      <p class="text-ui-sm text-muted-foreground">Showing: {selected().join(", ") || "everything"}</p>
    </div>
  );
}
