import { GlowBorder } from "@ashlar-ui/ui/components/glow-border";

export default function GlowBorderCard() {
  return (
    <GlowBorder radius={14} arc={90} speed={6} bloom={24} class="w-72">
      <div class="flex flex-col gap-1 p-4">
        <p class="text-ui font-medium">Rebuilding your reports</p>
        <p class="text-ui-sm text-muted-foreground">Recomputing expectancy for 1,284 trades.</p>
      </div>
    </GlowBorder>
  );
}
