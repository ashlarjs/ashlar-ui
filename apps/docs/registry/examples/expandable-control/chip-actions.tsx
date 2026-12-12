import { ExpandableChip } from "@ashlar-ui/ui/components/expandable-control";
import { CopyIcon, EditIcon } from "@ashlar-ui/ui/icons";

export default function ExpandableChipActions() {
  return (
    <div class="flex gap-2">
      <ExpandableChip label="api-key-7f3a" actionIcon={<CopyIcon />} actionLabel="Copy api-key-7f3a" onAction={() => navigator.clipboard?.writeText("api-key-7f3a")} />
      <ExpandableChip label="Draft" actionIcon={<EditIcon />} actionLabel="Rename Draft" collapseOnAction={false} />
    </div>
  );
}
