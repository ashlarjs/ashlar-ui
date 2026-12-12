import { Switch } from "@ashlar-ui/ui/components/switch";

export default function SwitchSettingsRow() {
  return (
    <div class="flex w-full max-w-sm flex-col divide-y divide-border rounded-xl bg-card px-4 shadow-raised">
      <div class="py-3">
        <Switch placement="end" defaultChecked label="Daily digest" description="Approvals waiting, runs that finished or failed" />
      </div>
      <div class="py-3">
        <Switch placement="end" label="Weekly report" description="Every Monday at 9:00" />
      </div>
    </div>
  );
}
