import { createSignal } from "solid-js";
import { AnimatedNumber } from "@ashlar-ui/ui/components/animated-number";
import { Button } from "@ashlar-ui/ui/components/button";

export default function AnimatedNumberDemo() {
  const [value, setValue] = createSignal(1842);
  return (
    <div class="flex flex-col items-start gap-4">
      <div class="flex items-baseline gap-6">
        <AnimatedNumber value={value()} class="text-ui-3xl font-semibold" />
        <AnimatedNumber value={value() / 100} format={{ style: "currency", currency: "EUR" }} class="text-ui-lg text-muted-foreground" />
      </div>
      <Button size="sm" variant="secondary" onClick={() => setValue(Math.round(Math.random() * 20000))}>
        Randomise
      </Button>
    </div>
  );
}
