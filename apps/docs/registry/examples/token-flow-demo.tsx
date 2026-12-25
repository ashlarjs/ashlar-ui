import { TokenFlow } from "@ashlar-ui/ui/components/token-flow";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <TokenFlow
        title="Token Flow"
        nodes={[
          { id: "a", label: "Prompt" },
          { id: "b", label: "History" },
          { id: "c", label: "Model" },
          { id: "d", label: "Answer" },
        ]}
        flows={[
          { from: "a", to: "c", tokens: 200, cost: 0.02 },
          { from: "b", to: "c", tokens: 500, cost: 0.05 },
          { from: "c", to: "d", tokens: 150, cost: 0.04 },
        ]}
        format={(n, c) => n + " · $" + c.toFixed(2)}
      />
    </div>
  );
}
