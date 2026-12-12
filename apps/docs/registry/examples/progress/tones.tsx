import { Progress, ProgressLabel, ProgressValue } from "@ashlar-ui/ui/components/progress";

const ROWS = [
  { label: "Onboarding", value: 100, tone: "success" as const },
  { label: "Storage", value: 64, tone: "default" as const },
  { label: "Seats", value: 88, tone: "warning" as const },
  { label: "API quota", value: 100, tone: "destructive" as const },
];

export default function ProgressTones() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-4">
      {ROWS.map((r) => (
        <Progress value={r.value} tone={r.tone}>
          <div class="flex justify-between">
            <ProgressLabel>{r.label}</ProgressLabel>
            <ProgressValue />
          </div>
        </Progress>
      ))}
    </div>
  );
}
