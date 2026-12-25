import { DecisionPipeline } from "@ashlar-ui/ui/components/decision-pipeline";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <DecisionPipeline
        title="Decision Pipeline"
        steps={[
          {
            label: "Extract",
            model: "Birch",
            input: "Grade 8 maths",
            output: "8",
            type: "number",
            cost: 0.02,
          },
          {
            label: "Route",
            model: "Elm",
            input: "8",
            output: "Junior",
            type: "string",
            cost: 0.04,
          },
        ]}
        format={(v) => "$" + v.toFixed(2)}
      />
    </div>
  );
}
