import { Progress } from "@ashlar-ui/ui/components/progress";

export default function ProgressSizes() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-5">
      <Progress size="sm" value={30} aria-label="Small" />
      <Progress value={55} aria-label="Default" />
      <Progress size="lg" value={80} aria-label="Large" />
    </div>
  );
}
