import { Checkbox } from "@ashlar-ui/ui/components/checkbox"
import { Label } from "@ashlar-ui/ui/components/label"

export default function LabelWithCheckbox() {
  return (
    <div class="flex flex-col gap-3">
      <Label class="gap-3">
        <Checkbox defaultChecked />
        Remember this device
      </Label>
      <Label class="gap-3 font-normal">
        <Checkbox />
        Email me product updates
      </Label>
    </div>
  );
}
