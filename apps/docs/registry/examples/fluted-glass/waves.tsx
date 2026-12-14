import { FlutedGlass } from "@ashlar-ui/ui/components/fluted-glass";

export default function FlutedGlassWaves() {
  return (
    <FlutedGlass
      preset="sky"
      shape="waves"
      angle={20}
      flutes={10}
      refraction={1.45}
      aberration={0.32}
      class="h-72 w-[44rem] max-w-full rounded-3xl text-foreground"
    >
      <div class="flex h-full flex-col justify-end gap-1.5 p-8">
        <p class="font-mono text-ui-xs tracking-[0.2em] text-muted-foreground uppercase">shape=&quot;waves&quot; · angle=20</p>
        <p class="text-2xl font-semibold tracking-tight">Angled frosted waves</p>
      </div>
    </FlutedGlass>
  );
}
