import { UsageMeter } from "@ashlar-ui/ui/components/usage-meter";

export default function UsageMeterReadouts() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-5">
      <UsageMeter label="Spend this month" value={1284.5} max={2000} readout="value" formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
      <UsageMeter label="Index coverage" value={0.72} max={1} readout="percent" />
      <UsageMeter label="Quiet meter" value={30} max={100} readout="none" />
    </div>
  );
}
