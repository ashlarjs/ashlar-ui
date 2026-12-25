import { ExperimentCard } from "@ashlar-ui/ui/components/experiment-card";
import { createSignal } from "solid-js";
export default function Demo() {
  const [winner, set] = createSignal<string>();
  return (
    <div class="w-full max-w-lg">
      <ExperimentCard
        title="Experiment Card"
        metrics={["Completion", "Time"]}
        variants={[
          {
            id: "a",
            label: "Short",
            series: [
              [65, 69, 70, 76],
              [29, 26, 22, 21],
            ],
          },
          {
            id: "b",
            label: "Guided",
            series: [
              [62, 73, 77, 82],
              [31, 33, 27, 24],
            ],
          },
        ]}
        format={(v, i) => v + (i ? " s" : "%")}
        winner={winner()}
        onPick={set}
      />
    </div>
  );
}
