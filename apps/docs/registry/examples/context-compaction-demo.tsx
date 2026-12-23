import { ContextCompaction } from "@ashlar-ui/ui/components/context-compaction";
import { createSignal } from "solid-js";
export default function Demo() {
  const [items, set] = createSignal(
    [
      { id: "a", label: "Search", value: 280, detail: "8 results" },
      { id: "b", label: "Draft", value: 430, detail: "First pass" },
      { id: "c", label: "Review", value: 190, detail: "2 checks" },
    ].map((v) => ({ ...v, removable: true })),
  );
  return (
    <div class="w-full min-w-0 max-w-lg">
      <ContextCompaction
        title="Context Compaction"
        items={items()}
        limit={1200}
        compact="Summarize"
        onCompact={() =>
          set([
            { id: "summary", label: "Summary", value: 240, detail: "Condensed", removable: false },
          ])
        }
        summarySize={240}
        format={(n) => n.toLocaleString("en")}
      />
    </div>
  );
}
