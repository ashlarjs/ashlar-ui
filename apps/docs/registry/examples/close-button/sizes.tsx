import { CloseButton } from "@ashlar-ui/ui/components/close-button";

export default function CloseButtonSizes() {
  return (
    <div class="flex flex-col items-center gap-4">
      <div class="flex items-center gap-3">
        {(["xs", "sm", "default", "lg"] as const).map((size) => <CloseButton size={size} label={`Close, ${size}`} />)}
      </div>
      <div class="flex items-center gap-3">
        {(["xs", "sm", "default", "lg"] as const).map((size) => <CloseButton size={size} shape="round" label={`Close, ${size}, round`} />)}
      </div>
      <div class="relative h-24 w-40 overflow-hidden rounded-xl bg-gradient-to-br from-foreground/20 to-foreground/5">
        <CloseButton shape="round" size="sm" label="Remove image" class="absolute end-1.5 top-1.5 bg-card/80 shadow-raised backdrop-blur" />
      </div>
    </div>
  );
}
