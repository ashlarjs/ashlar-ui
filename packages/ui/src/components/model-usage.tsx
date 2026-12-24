import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { Show, For, createSignal, createMemo } from "solid-js";

export type ModelUsageRow = {
  group: string;
  model: string;
  tokens: number;
  calls: number;
  spend: number;
};
type Metric = "tokens" | "calls" | "spend";
export type ModelUsageProps = {
  /** Classes for the root element. */
  class?: string;
  rows: readonly ModelUsageRow[];
  labels: Record<Metric | "title", string>;
  format: (amount: number, metric: Metric) => string;
};
const metrics: Metric[] = ["calls", "tokens", "spend"];
export function ModelUsage(props: ModelUsageProps) {
  const [metric, setMetric] = createSignal<Metric>("calls");
  const [chosen, choose] = createSignal<string>();
  const groups = createMemo(() => {
    const map = new Map<string, Map<string, number>>();
    for (const row of props.rows) {
      const values = map.get(row.group) ?? new Map<string, number>();
      const n = row[metric()];
      if (!Number.isFinite(n) || n < 0) continue;
      values.set(row.model, (values.get(row.model) ?? 0) + n);
      map.set(row.group, values);
    }
    return [...map]
      .map(([label, entries]) => ({
        label,
        entries: [...entries].sort((a, b) => b[1] - a[1]),
        total: [...entries.values()].reduce((a, b) => a + b, 0),
      }))
      .sort((a, b) => b.total - a.total);
  });
  const max = () => Math.max(1, ...groups().map((g) => g.total));
  const fmt = (n: number) => props.format(n, metric());
  return (
    <Show when={groups().length}>
      <section
        aria-label={props.labels.title}
        data-slot="model-usage"
        class={cn("grid min-w-0 gap-3 py-3 text-ui-sm", props.class)}
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <strong class="font-medium">{props.labels.title}</strong>
          <SegmentedControl
            ariaLabel={props.labels.title}
            size="sm"
            pill={false}
            value={metric()}
            options={metrics.map((value) => ({ value, label: props.labels[value] }))}
            onChange={(v) => setMetric(v)}
          />
        </div>
        <For each={groups()}>
          {(g) => (
            <div class="min-w-0">
              <button
                type="button"
                aria-expanded={chosen() === g.label ? "true" : "false"}
                onClick={() => choose(chosen() === g.label ? undefined : g.label)}
                class="grid min-h-10 w-full gap-1.5 text-start outline-none focus-key:underline rounded-md motion-safe:transition-colors hover:bg-muted/60"
              >
                <span class="flex justify-between gap-2">
                  <span class="[overflow-wrap:anywhere]">
                    {g.label}{" "}
                    <span aria-hidden="true" class="text-muted-foreground">
                      {chosen() === g.label ? "−" : "+"}
                    </span>
                  </span>
                  <span class="tabular-nums">{fmt(g.total)}</span>
                </span>
                <span class="flex h-2.5 overflow-hidden rounded-full bg-muted">
                  <For each={g.entries}>
                    {([name, n], i) => (
                      <span
                        title={name + " · " + fmt(n)}
                        style={{
                          width: (100 * n) / max() + "%",
                          background: "var(--chart-" + (1 + (i() % 5)) + ")",
                        }}
                        class="motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-out"
                      />
                    )}
                  </For>
                </span>
              </button>
              <Show when={chosen() === g.label}>
                <dl class="mt-2 grid gap-2 rounded-lg bg-muted/50 p-3">
                  <For each={g.entries}>
                    {([name, n], i) => (
                      <div class="flex justify-between gap-2">
                        <dt class="[overflow-wrap:anywhere]">
                          <span
                            class="me-2 inline-block size-2 rounded-full"
                            style={{ background: "var(--chart-" + (1 + (i() % 5)) + ")" }}
                          />
                          {name}
                        </dt>
                        <dd class="tabular-nums">{fmt(n)}</dd>
                      </div>
                    )}
                  </For>
                </dl>
              </Show>
            </div>
          )}
        </For>
      </section>
    </Show>
  );
}
