import { RerankList } from "@ashlar-ui/ui/components/rerank-list";
import { createSignal } from "solid-js";
export default function Demo() {
  const [value, set] = createSignal(0.5);
  return (
    <div class="w-full min-w-0 max-w-lg">
      <RerankList
        title="Rerank List"
        items={[
          { label: "Chapter 1", similarity: 0.84, relevance: 0.37, excerpt: "Introduction" },
          { label: "Chapter 2", similarity: 0.73, relevance: 0.95, excerpt: "Worked examples" },
        ]}
        threshold={value()}
        onChange={set}
        cutoff="Keep above"
      />
    </div>
  );
}
