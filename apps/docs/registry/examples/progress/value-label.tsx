import { Progress, ProgressLabel } from "@ashlar-ui/ui/components/progress";

export default function ProgressValueLabel() {
  const done = 7;
  const total = 12;
  return (
    <div class="w-full max-w-sm">
      <Progress value={done} max={total} getValueLabel={({ value, max }) => `${value} of ${max} steps`}>
        <div class="flex justify-between">
          <ProgressLabel>Setup</ProgressLabel>
          <span class="text-ui-sm text-muted-foreground tabular-nums">{done} of {total} steps</span>
        </div>
      </Progress>
    </div>
  );
}
