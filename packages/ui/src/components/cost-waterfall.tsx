import { cn } from "../lib/utils";
import { Show, For, createSignal, createMemo } from "solid-js";

export type CostWaterfallProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  items: readonly { id: string; label: string; amount: number; detail?: string }[];
  format: (amount: number) => string;
};
export function CostWaterfall(p: CostWaterfallProps) {
  const [open, pick] = createSignal<string>();
  const ranked = createMemo(() => {
    let sum = 0;
    return p.items
      .filter((v) => Number.isFinite(v.amount) && v.amount >= 0)
      .sort((a, b) => b.amount - a.amount)
      .map((row) => {
        const start = sum;
        sum += row.amount;
        return { ...row, start, end: sum };
      });
  });
  const total = () => ranked().at(-1)?.end ?? 0;
  const percent = (v: number) => (total() ? (100 * v) / total() : 0) + "%";
  return (
    <Show when={ranked().length}>
      <section
        data-slot="cost-waterfall"
        aria-label={p.title}
        class={cn(
          "my-3 grid min-w-0 [overflow-wrap:anywhere] gap-1 rounded-lg bg-muted/40 p-3 text-ui-sm",
          p.class,
        )}
      >
        <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
          <strong>{p.title}</strong>
          <span class="text-end tabular-nums">{p.format(total())}</span>
        </div>
        <For each={ranked()}>
          {(v, i) => (
            <div class="min-w-0">
              <button
                type="button"
                class="grid min-h-8 w-full grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] items-center gap-2 rounded-md text-start rounded-md outline-none motion-safe:transition-colors focus-key:underline hover:bg-muted"
                aria-expanded={open() === v.id ? "true" : "false"}
                onClick={() => pick(open() === v.id ? undefined : v.id)}
              >
                <span class="truncate" title={v.label}>
                  {v.label}
                </span>
                <span class="relative block h-3 rounded-sm bg-foreground/5">
                  <span
                    class="absolute inset-y-0 rounded-sm motion-safe:transition-[width,left,inset-inline-start] motion-safe:duration-200 motion-safe:ease-out"
                    style={{
                      "inset-inline-start": percent(v.start),
                      width: percent(v.amount),
                      background: "var(--chart-" + (1 + (i() % 5)) + ")",
                    }}
                  />
                </span>
                <span class="text-end tabular-nums">{p.format(v.amount)}</span>
              </button>
              <Show when={open() === v.id}>
                <p class="pb-2 text-muted-foreground [overflow-wrap:anywhere]">
                  {v.label} · {p.format(v.start)} → {p.format(v.end)} {v.detail}
                </p>
              </Show>
            </div>
          )}
        </For>
      </section>
    </Show>
  );
}
