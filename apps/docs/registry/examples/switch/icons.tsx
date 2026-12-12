import { Label } from "@ashlar-ui/ui/components/label"
import { Switch } from "@ashlar-ui/ui/components/switch"

export default function SwitchIcons() {
  return (
    <div class="flex flex-col gap-4">
      <Label class="gap-3">
        <Switch icons defaultChecked />
        Captions
      </Label>
      <Label class="gap-3">
        <Switch icons size="lg" />
        Reduce transparency
      </Label>
    </div>
  );
}
