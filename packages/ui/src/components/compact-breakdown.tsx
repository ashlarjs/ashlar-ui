import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";
type Part = { id: string; label: string; value: number; detail?: string };
export type CompactBreakdownProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  periods: readonly { label: string; items: readonly Part[] }[];
  format: (n: number) => string;
};
export function CompactBreakdown(p: CompactBreakdownProps) {
  const [period, set] = createSignal(0);
  const parts = () => p.periods[period()]?.items ?? [];
  const [key, pick] = createSignal<string>();
  const values = createMemo(() =>
    parts()
      .filter((n) => Number.isFinite(n.value) && n.value >= 0)
      .sort((a, b) => b.value - a.value),
  );
  const sum = () => values().reduce((n, v) => n + v.value, 0);
  const percent = (n: number) => (sum() ? (100 * n) / sum() : 0);
  const color = (i: number) => "var(--chart-" + (1 + (i % 5)) + ")";
  const current = () => values().find((v) => v.id === key());

  return (
    <section
      data-visualization=""
      data-slot="compact-breakdown"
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
        value={String(period())}
        options={p.periods.map((item, i) => ({ value: String(i), label: item.label }))}
        onChange={(v) => set(Number(v))}
      />
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong class="text-heading tabular-nums">{p.format(sum())}</strong>
        <Show when={current()}>
          {(v) => (
            <span>
              {v().label} · {percent(v().value).toFixed(1)}%
            </span>
          )}
        </Show>
      </div>
      <div class="flex h-5 overflow-hidden rounded-md bg-muted" aria-hidden="true">
        <For each={values()}>
          {(v, i) => (
            <span
              class="motion-safe:transition-[width,height,top,left,opacity,background-color,transform]"
              onPointerEnter={() => pick(v.id)}
              style={{
                width: percent(v.value) + "%",
                background: color(i()),
                opacity: current() && current() !== v ? 0.45 : 1,
              }}
            />
          )}
        </For>
      </div>
      <div class="grid gap-1">
        <For each={values()}>
          {(v, i) => (
            <div class="flex items-center gap-1">
              <span class="size-2 shrink-0 rounded-full" style={{ background: color(i()) }} />
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                aria-pressed={key() === v.id ? "true" : "false"}
                onClick={() => pick(key() === v.id ? undefined : v.id)}
              >
                <span>{v.label}</span>
              </Button>
              <span class="ms-auto tabular-nums">{p.format(v.value)}</span>
            </div>
          )}
        </For>
      </div>
    </section>
  );
}
