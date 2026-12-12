import { For } from "solid-js";
import { ThinkingLoader, type ThinkingIndicator } from "@ashlar-ui/ui/components/thinking-loader";

const indicators: ThinkingIndicator[] = ["rays", "wave", "spin", "stars", "infinity"];

export default function ThinkingLoaderIndicators() {
  return (
    <div class="flex flex-col items-start gap-3">
      <For each={indicators}>{(indicator) => <ThinkingLoader indicator={indicator} phases={["Thinking"]} timer />}</For>
    </div>
  );
}
