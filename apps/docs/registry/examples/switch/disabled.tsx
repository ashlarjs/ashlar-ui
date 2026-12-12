import { Label } from "@ashlar-ui/ui/components/label"
import { Switch } from "@ashlar-ui/ui/components/switch"

export default function SwitchDisabled() {
  return (
    <div class="flex flex-col gap-3">
      <Label class="gap-3">
        <Switch disabled defaultChecked />
        Two-factor sign-in (required by your admin)
      </Label>
      <Label class="gap-3">
        <Switch disabled />
        Beta features (not available on this plan)
      </Label>
    </div>
  );
}
