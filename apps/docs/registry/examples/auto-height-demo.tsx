import { For, Match, Switch, createSignal } from "solid-js";
import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

type Tab = "summary" | "fees" | "limits";

const fees = [
  ["Card payments", "1.4% + $0.25"],
  ["International cards", "+1.5%"],
  ["Currency conversion", "+1.0%"],
  ["Instant payouts", "1.0%, min $0.50"],
  ["Disputes", "$15 each, refunded if won"],
];

export default function AutoHeightDemo() {
  const [tab, setTab] = createSignal<Tab>("summary");
  return (
    <div class="flex w-88 max-w-full flex-col gap-3">
      <SegmentedControl
        ariaLabel="Plan details"
        value={tab()}
        onChange={(v) => setTab(v as Tab)}
        options={[
          { value: "summary", label: "Summary" },
          { value: "fees", label: "Fees" },
          { value: "limits", label: "Limits" },
        ]}
      />
      <AutoHeight class="rounded-2xl bg-card shadow-raised" contentClass="p-4">
        <Switch>
          <Match when={tab() === "summary"}>
            <p class="text-ui text-muted-foreground">Standard pricing, paid out every two business days.</p>
          </Match>
          <Match when={tab() === "fees"}>
            <dl class="flex flex-col gap-2 text-ui">
              <For each={fees}>
                {([k, v]) => (
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{k}</dt>
                    <dd class="tabular-nums">{v}</dd>
                  </div>
                )}
              </For>
            </dl>
          </Match>
          <Match when={tab() === "limits"}>
            <p class="text-ui text-muted-foreground">
              Up to $50,000 a day in card volume. Ask support to raise it once you have three months of history.
            </p>
          </Match>
        </Switch>
      </AutoHeight>
    </div>
  );
}
