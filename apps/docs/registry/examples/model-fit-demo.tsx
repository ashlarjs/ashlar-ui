import { ModelFit } from "@ashlar-ui/ui/components/model-fit";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <ModelFit
        title="Model Fit"
        capacity={16}
        format={(n) => n + " GB"}
        precisions={["Q4", "Q8", "FP16"]}
        models={[
          { name: "Elm", sizes: { Q4: 5, Q8: 9, FP16: 18 } },
          { name: "Birch", sizes: { Q4: 9, Q8: 18, FP16: 36 } },
        ]}
      />
    </div>
  );
}
