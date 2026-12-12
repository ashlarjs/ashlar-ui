import { createSignal } from "solid-js";
import { ExpandableButton, ExpandableChip } from "@ashlar-ui/ui/components/expandable-control";
import { BellIcon, PinIcon, XIcon } from "@ashlar-ui/ui/icons";

export default function ExpandableControlDemo() {
  const [tags, setTags] = createSignal(["Design", "Research", "Q3"]);
  return (
    <div class="flex flex-col items-center gap-4">
      <div class="flex gap-2">
        <ExpandableButton icon={<BellIcon />} label="Notify me" />
        <ExpandableButton icon={<PinIcon />} label="Pinned" defaultExpanded />
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        {tags().map((tag) => (
          <ExpandableChip
            label={tag}
            actionIcon={<XIcon />}
            actionLabel={`Remove ${tag}`}
            actionTone="destructive"
            onAction={() => setTags((t) => t.filter((x) => x !== tag))}
          />
        ))}
      </div>
    </div>
  );
}
