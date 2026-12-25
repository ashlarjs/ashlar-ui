import { ModelRouter } from "@ashlar-ui/ui/components/model-router";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <ModelRouter
        title="Model Router"
        strategies={["Economy", "Balanced", "Quality"].map((label, i) => ({
          label,
          models: [
            { id: "a", label: "Elm", requests: 90 - 40 * i, rate: 1 },
            { id: "b", label: "Oak", requests: 10 + 40 * i, rate: 4 },
          ],
        }))}
        format={(c) => "$" + c.toFixed(2)}
        gateway="Router"
      />
    </div>
  );
}
