import { For } from "solid-js";
import { Spotlight } from "@ashlar-ui/ui/components/spotlight";

const stats = [
  { name: "Win rate", value: "58%", note: "Across 214 trades this quarter" },
  { name: "Average hold", value: "3h 12m", note: "Shorter than last quarter" },
];

export default function SpotlightDemo() {
  return (
    <div class="grid w-full max-w-xl gap-3 sm:grid-cols-2">
      <For each={stats}>
        {(stat) => (
          <Spotlight class="rounded-xl border border-border bg-card p-5">
            <p class="text-ui-sm text-muted-foreground">{stat.name}</p>
            <p class="mt-1 text-ui-xl font-semibold tabular-nums">{stat.value}</p>
            <p class="mt-3 text-ui-sm text-muted-foreground">{stat.note}</p>
          </Spotlight>
        )}
      </For>
    </div>
  );
}
