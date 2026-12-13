import { Switch } from "@ashlar-ui/ui/components/switch"

export default function SwitchDemo() {
  return (
    <div class="flex flex-col gap-3">
      <Switch defaultChecked label="Auto-approve under $50" />
      <Switch label="Daily digest" />
      <Switch disabled label="Disabled" />
    </div>
  );
}
