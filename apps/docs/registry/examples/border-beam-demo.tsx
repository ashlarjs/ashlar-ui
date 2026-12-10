import { BorderBeam } from "@ashlar-ui/ui/components/border-beam";

export default function BorderBeamDemo() {
  return (
    <BorderBeam class="w-72 max-w-full rounded-xl bg-card p-5 shadow-raised">
      <div class="flex items-center gap-2 text-ui-sm text-muted-foreground">
        <span class="size-2 rounded-full bg-success" />
        Live session
      </div>
      <p class="mt-2 text-ui-xl font-semibold tabular-nums">+$1,284.50</p>
      <p class="text-ui-sm text-muted-foreground">NQ · 7 trades since the open</p>
    </BorderBeam>
  );
}
