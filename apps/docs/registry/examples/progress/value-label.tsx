import { Progress, ProgressLabel, ProgressValue } from "@ashlar-ui/ui/components/progress";

export default function ProgressValueLabel() {
  return (
    <div class="w-full max-w-sm">
      <Progress value={7} max={12} getValueLabel={({ value, max }) => `${value} of ${max} steps`}>
        <ProgressLabel>Setup</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  );
}
