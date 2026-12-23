import { CostWaterfall } from "@ashlar-ui/ui/components/cost-waterfall";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <CostWaterfall
        title="Run cost"
        format={(n) => "$" + n.toFixed(2)}
        items={[
          { id: "1", label: "Search", amount: 0.04 },
          { id: "2", label: "Summarize", amount: 0.12 },
          { id: "3", label: "Check", amount: 0.07 },
        ]}
      />
    </div>
  );
}
