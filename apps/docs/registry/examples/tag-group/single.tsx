import { createSignal } from "solid-js";
import { TagGroup } from "@ashlar-ui/ui/components/tag-group";

const RANGES = [
  { id: "24h", label: "24 hours" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
  { id: "all", label: "All time" },
];

export default function TagGroupSingle() {
  const [picked, setPicked] = createSignal(["7d"]);
  return (
    <div class="flex flex-col items-start gap-3">
      <TagGroup aria-label="Range" selectionMode="single" items={RANGES} selected={picked()} onSelectedChange={setPicked} />
      <p class="text-ui-sm text-muted-foreground">Range: {RANGES.find((r) => r.id === picked()[0])?.label ?? "none"}</p>
    </div>
  );
}
