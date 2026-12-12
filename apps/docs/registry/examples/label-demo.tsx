import { Label } from "@ashlar-ui/ui/components/label"
import { Switch } from "@ashlar-ui/ui/components/switch"

export default function LabelDemo() {
  return (
    <Label class="gap-3">
      <Switch defaultChecked />
      Notify me when tasks finish
    </Label>
  );
}
