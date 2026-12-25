import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";
type Point = { label: string; value: number; lower?: number; upper?: number };
export type TokenForecastProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  data: readonly Point[];
  format: (n: number) => string;
  observed: number;
  forecastLabel: string;
};
export function TokenForecast(p: TokenForecastProps) {
  const [key, pick] = createSignal<number>();
  const data = createMemo(() => p.data.filter((v) => Number.isFinite(v.value)));
  const length = () => data().length;
  const index = () => Math.min(key() ?? length() - 1, length() - 1);
  const selected = () => data()[index()];
  const max = () =>
    Math.max(1, ...data().map((v) => v.value), ...data().map((v) => v.upper ?? v.value));
  const min = () => Math.min(0, ...data().map((v) => v.value));
  const x = (i: number) => (500 * (i + 0.5)) / length();
  const y = (v: number) => 110 - (100 * (v - min())) / (max() - min());
  const color = (i: number) => "var(--chart-" + (1 + (i % 5)) + ")";

  return (
    <section
      data-visualization=""
      data-slot="token-forecast"
      aria-label={p.title}
      class={cn("grid min-w-0 gap-3 rounded-xl bg-card p-4 text-ui-sm shadow-border", p.class)}
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong class="text-ui font-medium">{p.title}</strong>
        <span>{index() >= p.observed ? p.forecastLabel : ""}</span>
      </div>
      <Show when={selected()}>
        {(v) => (
          <div class="flex flex-wrap items-baseline justify-between gap-1">
            <span class="text-muted-foreground [overflow-wrap:anywhere]">{v().label}</span>
            <span class="text-ui-lg font-semibold tabular-nums">
              {p.format(v().value) +
                (v().upper != null
                  ? " (" + p.format(v().lower ?? v().value) + " – " + p.format(v().upper!) + ")"
                  : "")}
            </span>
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
            <polygon
              fill={color(2)}
              opacity=".2"
              points={[
                ...data().map((v, i) => x(i) + "," + y(v.upper ?? v.value)),
                ...data()
                  .map((v, i) => x(i) + "," + y(v.lower ?? v.value))
                  .reverse(),
              ].join(" ")}
            />
            <polyline
              points={data()
                .slice(0, p.observed)
                .map((v, i) => x(i) + "," + y(v.value))
                .join(" ")}
              stroke={color(0)}
              stroke-width="2"
              vector-effect="non-scaling-stroke"
              fill="none"
            />
            <polyline
              points={data()
                .map((v, i) => x(i) + "," + y(v.value))
                .slice(Math.max(0, p.observed - 1))
                .join(" ")}
              stroke={color(0)}
              stroke-dasharray="4 4"
              stroke-width="2"
              vector-effect="non-scaling-stroke"
              fill="none"
            />
            <For each={data()}>
              {(v, i) => (
                <circle cx={x(i())} cy={y(v.value)} r={i() === index() ? 4 : 2} fill={color(0)} />
              )}
            </For>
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
