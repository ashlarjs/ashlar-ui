import { FlutedGlass } from "@ashlar-ui/ui/components/fluted-glass";

export default function FlutedGlassDemo() {
  return (
    <FlutedGlass preset="sky" class="h-96 w-[44rem] max-w-full rounded-3xl text-foreground">
      <div class="flex h-full flex-col justify-end gap-2 p-8">
        <p class="font-mono text-ui-xs tracking-[0.2em] text-muted-foreground uppercase">Reeded glass · WebGL</p>
        <p class="text-4xl font-semibold tracking-tight">Light through fluted glass</p>
        <p class="text-ui-lg text-muted-foreground">A drifting mesh behind architectural flutes; move the pointer to ripple the surface.</p>
      </div>
    </FlutedGlass>
  );
}
