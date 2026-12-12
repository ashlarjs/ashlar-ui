import { Blocks, Ripple, Ring, Steps, Wave } from "@ashlar-ui/ui/components/loading";

export default function LoadingVariants() {
  return (
    <div class="grid grid-cols-2 gap-x-8 gap-y-4 text-ui-sm text-muted-foreground sm:grid-cols-4">
      <span class="flex items-center gap-3 text-foreground"><Ring size={24} cap="flat" />flat cap</span>
      <span class="flex items-center gap-3 text-foreground"><Ring size={24} easing="stacked" />stacked easing</span>
      <span class="flex items-center gap-3 text-foreground"><Blocks size={24} sweep="rows" />rows sweep</span>
      <span class="flex items-center gap-3 text-foreground"><Blocks size={24} sweep="columns" />columns sweep</span>
      <span class="flex items-center gap-3 text-foreground"><Steps size={24} rows="double" />double rows</span>
      <span class="flex items-center gap-3 text-foreground"><Wave size={24} origin="bottom" />bottom origin</span>
      <span class="flex items-center gap-3 text-foreground"><Ripple size={24} direction="in" />inward ripple</span>
    </div>
  );
}
