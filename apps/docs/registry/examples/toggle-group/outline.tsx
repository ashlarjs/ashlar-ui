import { ToggleGroup, ToggleGroupItem } from "@ashlar-ui/ui/components/toggle-group";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ToggleGroupOutline() {
  return (
    <ToggleGroup multiple variant="outline" size="sm" defaultValue={["Mon", "Wed", "Fri"]} aria-label="Repeat on" class="gap-1">
      {days.map((d) => (
        <ToggleGroupItem value={d}>{d}</ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
