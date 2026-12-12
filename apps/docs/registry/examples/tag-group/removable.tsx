import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { TagGroup, type TagItem } from "@ashlar-ui/ui/components/tag-group";

const START: TagItem[] = [
  { id: "billing", label: "billing", color: "blue" },
  { id: "bug", label: "bug", color: "red" },
  { id: "mobile", label: "mobile", color: "purple" },
  { id: "p1", label: "P1", color: "orange" },
];

export default function TagGroupRemovable() {
  const [tags, setTags] = createSignal(START);
  return (
    <div class="flex flex-col items-start gap-3">
      <TagGroup aria-label="Labels" items={tags()} onRemove={(id) => setTags((t) => t.filter((x) => x.id !== id))} emptyText="No labels" />
      <Button size="xs" variant="ghost" onClick={() => setTags(START)}>Reset</Button>
    </div>
  );
}
