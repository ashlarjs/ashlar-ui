import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, For } from "solid-js";
import { TrendChart } from "@ashlar-ui/ui/components/trend-chart";
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const current = [328, 418, 369, 508, 446, 542, 601],
  prior = [290, 376, 312, 449, 380, 493, 517];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const changeRatio = sum(current) / sum(prior) - 1;
export default function Demo() {
  const [mode, change] = createSignal<"area" | "line" | "bars">("area");
  return (
    <div class="@container mx-auto grid w-full min-w-0 max-w-xl gap-2">
      <div class="z-10 flex w-fit items-center justify-self-end self-start rounded-lg bg-muted/75 p-0.5 @[25rem]:col-start-1 @[25rem]:row-start-1 @[25rem]:me-4 @[25rem]:mt-4">
        <For each={["area", "line", "bars"] as const}>
          {(m) => (
            <Button
              size="sm"
              variant="ghost"
              type="button"
              class="aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
              aria-pressed={mode() === m ? "true" : "false"}
              onClick={() => change(m)}
            >
              {m}
            </Button>
          )}
        </For>
      </div>
      <div class="min-w-0 @[25rem]:col-start-1 @[25rem]:row-start-1">
        <TrendChart
          title="Questions reviewed"
          headline={sum(current).toLocaleString("en")}
          delta={changeRatio.toLocaleString("en", {
            style: "percent",
            maximumFractionDigits: 1,
            signDisplay: "exceptZero",
          })}
          tone={changeRatio >= 0 ? "up" : "down"}
          previousLabel="Last week"
          mode={mode()}
          data={current.map((value, i) => ({ label: days[i], value, previous: prior[i] }))}
          format={(n) => n.toLocaleString("en", { maximumFractionDigits: 1 })}
        />
      </div>
    </div>
  );
}
