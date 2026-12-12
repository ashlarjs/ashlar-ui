import { UsageMeter } from "@ashlar-ui/ui/components/usage-meter";
import { Button } from "@ashlar-ui/ui/components/button";

export default function UsageMeterPlan() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-card p-4 shadow-raised">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-ui font-medium">Team plan</p>
          <p class="text-ui-sm text-muted-foreground">Renews Jan 1</p>
        </div>
        <Button size="xs" variant="secondary">Upgrade</Button>
      </div>
      <UsageMeter label="Seats" value={18} max={20} readout="value" warnAt={0.8} />
      <UsageMeter label="Storage" value={31} max={100} unit="GB" />
      <UsageMeter label="AI credits" value={9200} max={10000} readout="value" warnAt={0.8} dangerAt={0.95} />
    </div>
  );
}
