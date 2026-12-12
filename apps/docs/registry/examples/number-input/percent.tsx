import { NumberInput } from "@ashlar-ui/ui/components/number-input";

export default function NumberInputPercent() {
  return <NumberInput aria-label="Sampling rate" defaultValue={0.25} min={0} max={1} step={0.05} formatOptions={{ style: "percent" }} class="w-40" />;
}
