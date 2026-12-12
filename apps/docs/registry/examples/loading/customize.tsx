import { Orbit, Ring, Wave } from "@ashlar-ui/ui/components/loading";

export default function LoadingCustomize() {
  return (
    <div class="flex items-center gap-8 text-foreground">
      <Ring size={16} />
      <Ring size={32} color="var(--color-success)" />
      <Wave size={32} duration={1800} />
      <Orbit size={32} playState="paused" />
    </div>
  );
}
