import { GridBackground } from "@ashlar-ui/ui/components/grid-background";

export default function GridBackgroundDemo() {
  return (
    <GridBackground class="h-64 w-full max-w-xl rounded-xl bg-card shadow-raised">
      <div class="grid h-full place-items-center text-center">
        <div>
          <p class="text-ui-xl font-semibold">Build on solid ground</p>
          <p class="text-ui-sm text-muted-foreground">The grid drifts one cell per loop.</p>
        </div>
      </div>
    </GridBackground>
  );
}
