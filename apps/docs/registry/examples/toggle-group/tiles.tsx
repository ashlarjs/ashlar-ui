import { MonitorIcon, MoonIcon, SunIcon } from "@ashlar-ui/ui/icons";
import { ToggleGroup, ToggleGroupItem, ToggleGroupItemIcon } from "@ashlar-ui/ui/components/toggle-group";

export default function ToggleGroupTiles() {
  return (
    <ToggleGroup variant="tile" defaultValue="system" aria-label="Appearance" class="grid w-72 max-w-full grid-cols-3 gap-2">
      <ToggleGroupItem value="light">
        <ToggleGroupItemIcon>
          <SunIcon />
        </ToggleGroupItemIcon>
        Light
      </ToggleGroupItem>
      <ToggleGroupItem value="dark">
        <ToggleGroupItemIcon>
          <MoonIcon />
        </ToggleGroupItemIcon>
        Dark
      </ToggleGroupItem>
      <ToggleGroupItem value="system">
        <ToggleGroupItemIcon>
          <MonitorIcon />
        </ToggleGroupItemIcon>
        System
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
