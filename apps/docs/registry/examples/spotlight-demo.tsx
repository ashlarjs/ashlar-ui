import { For } from "solid-js";
import { Spotlight } from "@ashlar-ui/ui/components/spotlight";

const plans = [
  { name: "Starter", price: "$0", note: "One account, 90 days of history" },
  { name: "Pro", price: "$19", note: "Unlimited accounts and reports" },
];

export default function SpotlightDemo() {
  return (
    <div class="grid w-full max-w-xl gap-3 sm:grid-cols-2">
      <For each={plans}>
        {(plan) => (
          <Spotlight class="rounded-xl border border-border bg-card p-5">
            <p class="text-ui-sm text-muted-foreground">{plan.name}</p>
            <p class="mt-1 text-ui-xl font-semibold tabular-nums">{plan.price}</p>
            <p class="mt-3 text-ui-sm text-muted-foreground">{plan.note}</p>
          </Spotlight>
        )}
      </For>
    </div>
  );
}
