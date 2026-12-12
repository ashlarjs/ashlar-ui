import { For, createSignal } from "solid-js";
import { Highlight, HighlightItem } from "@ashlar-ui/ui/components/highlight";

const ranges = ["1D", "1W", "1M", "3M", "YTD", "1Y", "All"];

export default function HighlightTabs() {
  const [range, setRange] = createSignal("1M");
  return (
    <Highlight
      role="radiogroup"
      aria-label="Range"
      value={range()}
      hover={false}
      highlightClass="rounded-md bg-background shadow-raised dark:bg-fill-active dark:shadow-none"
      class="inline-flex gap-0.5 rounded-lg bg-muted p-0.5"
    >
      <For each={ranges}>
        {(r) => (
          <HighlightItem
            as="button"
            type="button"
            role="radio"
            aria-checked={range() === r ? "true" : "false"}
            value={r}
            onClick={() => setRange(r)}
            class="h-7 cursor-pointer rounded-md px-3 text-ui-sm font-medium text-muted-foreground outline-none tabular-nums data-highlighted:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {r}
          </HighlightItem>
        )}
      </For>
    </Highlight>
  );
}
