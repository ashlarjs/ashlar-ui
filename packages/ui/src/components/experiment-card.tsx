import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { Button } from "./button";
import { For, createSignal } from "solid-js";

export type ExperimentCardProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  metrics: readonly string[];
  variants: readonly { id: string; label: string; series: number[][] }[];
  winner?: string;
  onPick: (id: string) => void;
  format: (value: number, metric: number) => string;
};
export function ExperimentCard(p: ExperimentCardProps) {
  const [metric, set] = createSignal(0);
  const series = (v: ExperimentCardProps["variants"][number]) => v.series[metric()] ?? [];
  const max = () => Math.max(1, ...p.variants.flatMap(series));
  return (
    <section
      data-visualization=""
      data-slot="experiment-card"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <SegmentedControl
        size="sm"
        pill={false}
        ariaLabel={p.title}
        value={String(metric())}
        options={p.metrics.map((item, i) => ({ value: String(i), label: item }))}
        onChange={(v) => set(Number(v))}
      />
      <For each={p.variants}>
        {(v, i) => (
          <Button
            size="sm"
            variant="ghost"
            type="button"
            class="aria-pressed:bg-secondary aria-pressed:text-foreground"
            aria-pressed={v.id === p.winner ? "true" : "false"}
            onClick={() => p.onPick(v.id)}
          >
            <span class="grid w-full grid-cols-[1fr_1fr_1fr] items-center gap-1">
              <span>
                {v.id === p.winner ? "✓ " : ""}
                {v.label}
              </span>
              <svg viewBox="0 0 120 36" class="size-full max-h-9" aria-hidden="true">
                <polyline
                  points={series(v)
                    .map(
                      (n, j) =>
                        (120 * j) / Math.max(1, series(v).length - 1) +
                        "," +
                        (34 - (32 * n) / max()),
                    )
                    .join(" ")}
                  stroke="currentColor"
                  fill="none"
                  stroke-width="2"
                />
              </svg>
              <span class="tabular-nums">
                {series(v).length ? p.format(series(v).at(-1)!, metric()) : "—"}
              </span>
            </span>
          </Button>
        )}
      </For>
    </section>
  );
}
