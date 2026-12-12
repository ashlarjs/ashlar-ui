import { Label } from "@ashlar-ui/ui/components/label"
import { Switch } from "@ashlar-ui/ui/components/switch"

export default function SwitchReadOnly() {
  return (
    <Label class="gap-3">
      <Switch readOnly defaultChecked />
      Backups are on for every workspace
    </Label>
  );
}
