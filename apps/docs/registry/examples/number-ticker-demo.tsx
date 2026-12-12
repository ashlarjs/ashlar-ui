import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { NumberTicker } from "@ashlar-ui/ui/components/number-ticker";

export default function NumberTickerDemo() {
  const [value, setValue] = createSignal(48240);
  return (
    <div class="flex flex-col items-start gap-4">
      <NumberTicker
        value={value()}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        class="text-ui-3xl font-semibold"
      />
      <div class="flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => setValue((v) => v + Math.round(Math.random() * 9000))}>
          Up
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setValue((v) => Math.max(0, v - Math.round(Math.random() * 9000)))}>
          Down
        </Button>
      </div>
    </div>
  );
}
