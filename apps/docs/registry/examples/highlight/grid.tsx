import { For } from "solid-js";
import { Highlight } from "@ashlar-ui/ui/components/highlight";

const metrics = [
  { label: "Revenue", value: "$48.2k", delta: "+6.1%" },
  { label: "Orders", value: "1,284", delta: "+2.4%" },
  { label: "Refunds", value: "23", delta: "−0.8%" },
  { label: "Avg. order", value: "$37.50", delta: "+3.7%" },
  { label: "New customers", value: "312", delta: "+9.0%" },
  { label: "Churn", value: "1.9%", delta: "+0.4%" },
];

/** Hover only, on plain markup: any element with data-highlight-item counts. */
export default function HighlightGrid() {
  return (
    <Highlight highlightClass="rounded-xl bg-muted" class="grid w-[30rem] max-w-full grid-cols-3 gap-1 rounded-2xl bg-card p-1.5 shadow-raised">
      <For each={metrics}>
        {(m) => (
          <a data-highlight-item href="#" class="flex flex-col gap-1 rounded-xl p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={(e) => e.preventDefault()}>
            <span class="text-ui-xs text-muted-foreground">{m.label}</span>
            <span class="text-ui-lg font-semibold tabular-nums">{m.value}</span>
            <span class="text-ui-xs text-muted-foreground tabular-nums">{m.delta}</span>
          </a>
        )}
      </For>
    </Highlight>
  );
}
