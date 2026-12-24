import { FlowDiagram } from "@ashlar-ui/ui/components/flow-diagram";

export default function FlowDiagramDemo() {
  return (
    <div class="w-full">
      <FlowDiagram
        label="Dispatch"
        inputs={[{ label: "Queue", value: 12 }]}
        hub={{ label: "Worker" }}
        outputs={[
          { label: "Done", value: 10 },
          { label: "Pending", value: 2 },
        ]}
      />
    </div>
  );
}
