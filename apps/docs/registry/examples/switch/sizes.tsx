import { Label } from "@ashlar-ui/ui/components/label"
import { Switch } from "@ashlar-ui/ui/components/switch"

export default function SwitchSizes() {
  return (
    <div class="flex items-center gap-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Label>
          <Switch size={size} defaultChecked />
          {size === "sm" ? "Small" : size === "lg" ? "Large" : "Default"}
        </Label>
      ))}
    </div>
  );
}
