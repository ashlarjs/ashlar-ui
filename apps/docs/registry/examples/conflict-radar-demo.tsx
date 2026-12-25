import { ConflictRadar } from "@ashlar-ui/ui/components/conflict-radar";
import { createSignal } from "solid-js";
export default function Demo() {
  const [files, set] = createSignal([
    { id: "a", name: "Cover", edits: { Editor: "Shorten title", Design: "Split title" } },
    { id: "b", name: "List", edits: { Editor: "Reorder", Design: "Combine" } },
  ]);
  return (
    <div class="w-full max-w-lg">
      <ConflictRadar
        title="Conflict Radar"
        agents={["Editor", "Design"]}
        files={files()}
        merge="Merge choices"
        onMerge={() => set([])}
      />
    </div>
  );
}
