import { createSignal } from "solid-js";
import { AspectRatio, AspectRatioImage } from "@ashlar-ui/ui/components/aspect-ratio";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

const RATIOS = [{ value: "16/9", label: "16:9" }, { value: "4/3", label: "4:3" }, { value: "1/1", label: "1:1" }] as const;

export default function AspectRatioDemo() {
  const [ratio, setRatio] = createSignal<"16/9" | "4/3" | "1/1">("16/9");
  const value = () => {
    const [w, h] = ratio().split("/").map(Number);
    return w! / h!;
  };
  return (
    <div class="flex w-full max-w-md flex-col gap-3">
      <SegmentedControl ariaLabel="Ratio" size="sm" value={ratio()} options={RATIOS} onChange={setRatio} class="self-start" />
      <AspectRatio ratio={value()} animated radius={12}>
        <AspectRatioImage src="/examples/dusk.svg" alt="Hills at dusk" />
      </AspectRatio>
    </div>
  );
}
