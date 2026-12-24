import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";
type Point = { label: string; value: number; series?: number };
export type TokenBudgetProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  data: readonly Point[];
  format: (n: number) => string;
  limit: number;
  meanLabel: string;
};
export function TokenBudget(p: TokenBudgetProps) {
  const [key, pick] = createSignal<number>();
  const data = createMemo(() => p.data.filter((v) => Number.isFinite(v.value)));
  const length = () => data().length;
  const index = () => Math.min(key() ?? length() - 1, length() - 1);
  const selected = () => data()[index()];
  const max = () => Math.max(1, ...data().map((v) => v.value), p.limit);
  const min = () => Math.min(0, ...data().map((v) => v.value));
  const x = (i: number) => (500 * (i + 0.5)) / length();
  const y = (v: number) => 110 - (100 * (v - min())) / (max() - min());
  const color = (i: number) => "var(--chart-" + (1 + (i % 5)) + ")";

  return (
    <section
      data-visualization=""
      data-slot="token-budget"
      aria-label={p.title}
      class={cn("grid min-w-0 gap-3 rounded-xl bg-card p-4 text-ui-sm shadow-border", p.class)}
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong class="text-ui font-medium">{p.title}</strong>
        <span>
          {p.meanLabel} ·{" "}
          {length() ? p.format(data().reduce((n, v) => n + v.value, 0) / length()) : "—"} /{" "}
          {p.format(p.limit)}
        </span>
      </div>
      <Show when={selected()}>
        {(v) => (
          <div class="flex flex-wrap items-baseline justify-between gap-1">
            <span class="text-muted-foreground [overflow-wrap:anywhere]">{v().label}</span>
            <span class="text-ui-lg font-semibold tabular-nums">{p.format(v().value)}</span>
          </div>
        )}
      </Show>
      <Show when={length()}>
        <div class="relative h-32">
          <svg
            class="absolute size-full overflow-visible"
            aria-hidden="true"
            viewBox="0 0 500 120"
            preserveAspectRatio="none"
          >
            <line x1="0" x2="500" y1={y(0)} y2={y(0)} stroke="var(--border)" />
            <For each={data()}>
              {(v, i) => (
                <rect
                  x={x(i()) - 170 / length()}
                  width={340 / length()}
                  y={Math.min(y(0), y(Math.min(v.value, p.limit)))}
                  height={Math.abs(y(0) - y(Math.min(v.value, p.limit)))}
                  rx="2"
                  fill={color(v.series ?? 0)}
                  class="motion-safe:transition-[width,height,top,left,opacity,background-color,transform]"
                />
              )}
            </For>
            <For each={data()}>
              {(v, i) => (
                <rect
                  x={x(i()) - 170 / length()}
                  width={340 / length()}
                  y={Math.min(y(p.limit), y(Math.max(v.value, p.limit)))}
                  height={Math.abs(y(p.limit) - y(Math.max(v.value, p.limit)))}
                  rx="2"
                  fill={"var(--destructive)"}
                  class="motion-safe:transition-[width,height,top,left,opacity,background-color,transform]"
                />
              )}
            </For>
            <line
              x1="0"
              x2="500"
              y1={y(p.limit)}
              y2={y(p.limit)}
              stroke="var(--destructive)"
              stroke-width="1.5"
              stroke-dasharray="4 4"
            />
            <line
              x1={x(index())}
              x2={x(index())}
              y1="0"
              y2="116"
              stroke="currentColor"
              opacity=".5"
              stroke-dasharray="3 3"
            />
          </svg>
          <div class="absolute inset-0 flex">
            <For each={data()}>
              {(v, i) => (
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  aria-label={v.label + " · " + p.format(v.value)}
                  aria-pressed={i() === index() ? "true" : "false"}
                  onPointerEnter={() => pick(i())}
                  onFocus={() => pick(i())}
                  onClick={() => pick(i())}
                  class="min-w-0 flex-1"
                />
              )}
            </For>
          </div>
        </div>
        <div class="flex justify-between gap-3 text-muted-foreground">
          <span class="truncate">{data()[0]?.label}</span>
          <span class="truncate">{data().at(-1)?.label}</span>
        </div>
      </Show>
    </section>
  );
}
