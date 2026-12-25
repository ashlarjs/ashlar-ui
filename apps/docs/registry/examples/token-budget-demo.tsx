import { TokenBudget } from "@ashlar-ui/ui/components/token-budget";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <TokenBudget
        title="Token Budget"
        data={[21, 36, 30, 41, 64, 58, 72, 83].map((value, i) => ({
          label: "Day " + (i + 1),
          value,
          series: i % 2,
        }))}
        format={(n) => Math.round(n) + "K"}
        limit={60}
        meanLabel="Mean"
      />
    </div>
  );
}
