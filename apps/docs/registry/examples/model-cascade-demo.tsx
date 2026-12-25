import { ModelCascade } from "@ashlar-ui/ui/components/model-cascade";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <ModelCascade
        title="Model Cascade"
        stages={[
          { label: "Fast", threshold: 0.8 },
          { label: "Precise", threshold: 0.9 },
          { label: "Manual", threshold: 0 },
        ]}
        items={Array.from({ length: 18 }, (_, i) => ({
          id: String(i + 1),
          label: "Example " + (i + 1),
          scores: [i % 3 ? 0.82 : 0.7, i % 2 ? 0.94 : 0.71],
        }))}
      />
    </div>
  );
}
