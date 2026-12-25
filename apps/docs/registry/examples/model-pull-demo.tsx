import { ModelPull } from "@ashlar-ui/ui/components/model-pull";
import { createSignal } from "solid-js";
export default function Demo() {
  const [done, set] = createSignal(false);
  return (
    <div class="w-full max-w-lg">
      <ModelPull
        title="Model Pull"
        layers={[
          { id: "a", label: "Weights", bytes: 920, total: 1120, status: "Downloading" },
          {
            id: "b",
            label: "Tokenizer",
            bytes: done() ? 64 : 0,
            total: 64,
            status: done() ? "Verified" : "Interrupted",
            failed: !done(),
          },
        ]}
        bytesPerSecond={8}
        format={(v) => v + " MB"}
        eta={(v) => v + " s"}
        retry="Retry"
        onRetry={() => set(true)}
      />
    </div>
  );
}
