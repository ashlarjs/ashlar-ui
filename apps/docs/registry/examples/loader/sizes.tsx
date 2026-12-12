import { For } from "solid-js";
import { Loader } from "@ashlar-ui/ui/components/loader";

/** Sizes, and colour from the text colour. */
export default function LoaderSizes() {
  return (
    <div class="flex items-center gap-6 text-primary">
      <For each={["xs", "sm", "md", "lg"] as const}>{(size) => <Loader variant="ring" size={size} />}</For>
      <Loader variant="dots" size="lg" class="text-muted-foreground" speed={0.5} />
    </div>
  );
}
