import { Checkbox } from "@ashlar-ui/ui/components/checkbox"
import { Label } from "@ashlar-ui/ui/components/label"

export default function CheckboxSizes() {
  return (
    <div class="flex items-center gap-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Label>
          <Checkbox size={size} defaultChecked />
          {size === "sm" ? "Small" : size === "lg" ? "Large" : "Default"}
        </Label>
      ))}
    </div>
  );
}
