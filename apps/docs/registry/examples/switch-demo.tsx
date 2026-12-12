import { Label } from "@ashlar-ui/ui/components/label"
import { Switch } from "@ashlar-ui/ui/components/switch"

export default function SwitchDemo() {
  return (
    <div class="flex flex-col gap-3">
      <Label class="gap-3">
        <Switch defaultChecked />
        Auto-approve under $50
      </Label>
      <Label class="gap-3">
        <Switch />
        Daily digest
      </Label>
      <Label class="gap-3">
        <Switch disabled />
        Disabled
      </Label>
    </div>
  );
}
