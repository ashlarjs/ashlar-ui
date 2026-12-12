import { Checkbox } from "@ashlar-ui/ui/components/checkbox"
import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"
import { Switch } from "@ashlar-ui/ui/components/switch"

export default function LabelDisabled() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-5">
      <Label class="gap-3 font-normal">
        <Checkbox disabled defaultChecked />
        Sync contacts (managed by your admin)
      </Label>
      <div class="flex items-center gap-3">
        <Switch id="label-disabled-switch" disabled />
        <Label for="label-disabled-switch">Beta features</Label>
      </div>
      <div data-disabled="true" class="group flex flex-col gap-2">
        <Label for="label-disabled-input">Billing email</Label>
        <Input id="label-disabled-input" disabled value="billing@example.com" />
      </div>
    </div>
  );
}
