import { LightRays } from "@ashlar-ui/ui/components/light-rays";

export default function LightRaysDemo() {
  return (
    <div class="relative flex h-72 w-full items-end overflow-hidden rounded-xl bg-background p-6">
      <LightRays class="absolute inset-0 size-full" />
      <div class="relative">
        <p class="text-ui-lg font-medium text-foreground">Markets open in 12 minutes</p>
        <p class="text-ui-sm text-muted-foreground">Soft light behind content that reads on its own.</p>
      </div>
    </div>
  );
}
