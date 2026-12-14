import { Aurora } from "@ashlar-ui/ui/components/aurora";

export default function AuroraDemo() {
  return (
    <Aurora class="h-64 w-[36rem] max-w-full rounded-xl bg-card shadow-raised">
      <div class="grid h-full place-items-center text-center">
        <div>
          <p class="text-ui-xl font-semibold">Your trading week, reviewed</p>
          <p class="text-ui-sm text-muted-foreground">Colour drifts behind; the words stay still.</p>
        </div>
      </div>
    </Aurora>
  );
}
