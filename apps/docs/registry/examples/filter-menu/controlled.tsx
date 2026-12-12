import { createSignal } from "solid-js";
import { FilterMenu, type FilterValue } from "@ashlar-ui/ui/components/filter-menu";

const groups = [
  { id: "status", label: "Status", options: [{ id: "open", label: "Open" }, { id: "closed", label: "Closed" }] },
  { id: "label", label: "Label", options: [{ id: "bug", label: "Bug" }, { id: "docs", label: "Docs" }, { id: "ui", label: "UI" }] },
];

export default function FilterMenuControlled() {
  const [filters, setFilters] = createSignal<FilterValue>({});
  const count = () => Object.values(filters()).flat().length;
  return (
    <div class="flex flex-col items-center gap-2">
      <FilterMenu groups={groups} value={filters()} onChange={setFilters} defaultOpen={["status", "label"]} hints={false} />
      <p class="text-ui-sm text-muted-foreground">{count()} filter{count() === 1 ? "" : "s"} applied</p>
    </div>
  );
}
