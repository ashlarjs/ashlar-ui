import { UsageMeter } from "@ashlar-ui/ui/components/usage-meter";

export default function UsageMeterThresholds() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-5">
      <UsageMeter label="Builds" value={420} max={1000} warnAt={0.75} dangerAt={0.9} readout="value" />
      <UsageMeter label="Bandwidth" value={81} max={100} unit="GB" warnAt={0.75} dangerAt={0.9} />
      <UsageMeter label="Functions" value={96} max={100} unit="k" warnAt={0.75} dangerAt={0.9} description="Over 90%: new deploys queue." />
    </div>
  );
}
