import { NumberInput } from "@ashlar-ui/ui/components/number-input";

export default function NumberInputSizes() {
  return (
    <div class="flex w-48 flex-col gap-3">
      {(["xs", "sm", "default", "lg"] as const).map((size) => (
        <NumberInput size={size} defaultValue={4} min={1} max={16} aria-label={`Seats, ${size}`} />
      ))}
    </div>
  );
}
