import { PlanVsActual } from "@ashlar-ui/ui/components/plan-vs-actual";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-xl">
      <PlanVsActual
        title="Plan vs Actual"
        format={(n) => n + " ms"}
        spans={[
          { id: "0", label: "Read", start: 0, duration: 14, detail: "Input", plan: 20 },
          { id: "1", label: "Draft", start: 14, duration: 18, detail: "Outline", plan: 20 },
          { id: "2", label: "Review", start: 32, duration: 31, detail: "Check sources", plan: 20 },
          { id: "3", label: "Publish", start: 63, duration: 11, detail: "Delivery", plan: 20 },
        ]}
      />
    </div>
  );
}
