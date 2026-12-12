import { Checkbox } from "@ashlar-ui/ui/components/checkbox"
import { Label } from "@ashlar-ui/ui/components/label"

export default function CheckboxDisabled() {
  return (
    <div class="flex flex-col gap-3">
      <Label class="gap-3 font-normal">
        <Checkbox disabled />
        Unchecked
      </Label>
      <Label class="gap-3 font-normal">
        <Checkbox disabled defaultChecked />
        Checked
      </Label>
      <Label class="gap-3 font-normal">
        <Checkbox disabled indeterminate />
        Indeterminate
      </Label>
    </div>
  );
}
