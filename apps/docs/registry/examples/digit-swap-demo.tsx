import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { DigitSwap } from "@ashlar-ui/ui/components/digit-swap";

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function DigitSwapDemo() {
  const [yearly, setYearly] = createSignal(false);
  return (
    <div class="flex flex-col items-start gap-4">
      <DigitSwap
        value={`${fmt.format(yearly() ? 190 : 19)}/${yearly() ? "yr" : "mo"}`}
        suffixLength={3}
        class="text-ui-3xl font-semibold"
        suffixClass="text-ui-lg text-muted-foreground"
      />
      <DigitSwap value="•••• 4242" staggerFrom="end" class="font-mono text-ui-lg" />
      <Button size="sm" variant="secondary" onClick={() => setYearly((y) => !y)}>
        {yearly() ? "Monthly" : "Yearly"}
      </Button>
    </div>
  );
}
