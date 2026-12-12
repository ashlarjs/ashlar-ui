import { UsageMeter } from "@ashlar-ui/ui/components/usage-meter";

export default function UsageMeterDemo() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-5">
      <UsageMeter label="Storage" value={12.4} max={50} unit="GB" description="Files, attachments and backups." />
      <UsageMeter label="Seats" value={18} max={20} readout="value" />
      <UsageMeter label="API calls this month" value={97} max={100} readout="percent" description="Calls stop at the limit." />
    </div>
  );
}
