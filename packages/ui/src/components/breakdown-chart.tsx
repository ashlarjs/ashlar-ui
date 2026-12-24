import { cn } from "../lib/utils";
import { ChoiceSelect } from "./select";
import { For, Show, createMemo, createSignal } from "solid-js";
export type BreakdownChartProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  measures: readonly string[];
  segments: readonly string[];
  groups: readonly { label: string; values: readonly (readonly number[])[] }[];
  format: (n: number) => string;
  axes?: { measure: string; slice: string; segment: string; groups: string; segments: string };
};
const color = (i: number) => "var(--chart-" + [3, 6, 2, 1, 7, 8, 5, 4][i % 8] + ")";
export function BreakdownChart(p: BreakdownChartProps) {
  const [measure, choose] = createSignal(0);
  const [swap, transpose] = createSignal(false);
  const [highlight, hover] = createSignal<number>();
  const [pinned, pin] = createSignal<number>();
  const [tip, show] = createSignal(false);
  const metric = () => Math.min(measure(), Math.max(0, p.measures.length - 1));
  function clear() {
    hover(undefined);
    pin(undefined);
    show(false);
  }
  function flip(v: boolean) {
    transpose(v);
    clear();
  }
  const columns = createMemo(() => (swap() ? p.groups.map((g) => g.label) : p.segments));
  const rows = createMemo(() =>
    (swap() ? p.segments : p.groups.map((g) => g.label)).map((label, i) => {
      const values = columns().map((_, j) => {
        const n = p.groups[swap() ? j : i]?.values[metric()]?.[swap() ? i : j] ?? 0;
        return Number.isFinite(n) && n > 0 ? n : 0;
      });
      return { label, values, total: values.reduce((a, b) => a + b, 0) };
    }),
  );
  const max = createMemo(() => Math.max(1, ...rows().map((r) => r.total)));
  const active = () => highlight() ?? pinned();
  const current = () => rows()[active() ?? -1];
  function select(i: number) {
    pin(pinned() === i ? undefined : i);
  }
  const axis = () => (swap() ? p.axes?.segments : p.axes?.groups);
  return (
    <section
      data-visualization="breakdown-chart"
      data-slot="breakdown-chart"
      aria-label={p.title}
      class={cn(
        "min-w-0 overflow-hidden rounded-xl border border-border/70 bg-card text-ui-sm text-foreground shadow-sm tabular-nums",
        p.class,
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape") clear();
      }}
    >
      <header class="flex items-baseline justify-between gap-3 px-4 pt-3">
        <strong class="font-medium text-ui">{p.title}</strong>
        <span>
          {p.format(rows().reduce((n, r) => n + r.total, 0))}{" "}
          <span class="text-muted-foreground">{p.measures[metric()]}</span>
        </span>
      </header>
      <div class="flex flex-wrap items-end gap-2 p-4">
        <div class="grid min-w-0 flex-1 gap-1 text-muted-foreground">
          {p.axes?.measure}
          <ChoiceSelect
            label={p.axes?.measure ?? p.title}
            value={metric()}
            options={p.measures.map((label, value) => ({ label, value }))}
            onChange={(v) => {
              choose(v);
              clear();
            }}
          />
        </div>
        <Show when={p.axes}>
          {(a) => (
            <For each={[false, true]}>
              {(reverse) => (
                <div class="grid min-w-0 flex-1 gap-1 text-muted-foreground">
                  {reverse ? a().segment : a().slice}
                  <ChoiceSelect
                    label={reverse ? a().segment : a().slice}
                    value={Number(reverse !== swap())}
                    options={[
                      { value: 0, label: a().groups },
                      { value: 1, label: a().segments },
                    ]}
                    onChange={(v) => flip((v === 1) !== reverse)}
                  />
                </div>
              )}
            </For>
          )}
        </Show>
      </div>
      <div class="relative mx-4 mb-3 flex gap-2">
        <div class="flex h-36 flex-col justify-between text-end text-ui-xs text-muted-foreground">
          <For each={[1, 0.5, 0]}>{(f) => <span>{p.format(f * max())}</span>}</For>
        </div>
        <div
          class="relative flex min-w-0 flex-1 gap-1"
          onPointerLeave={() => {
            hover(undefined);
            show(false);
          }}
        >
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 top-1.5 flex h-[8.25rem] flex-col justify-between"
          >
            <For each={[0, 1, 2, 3, 4]}>{() => <span class="h-px bg-border/70" />}</For>
          </div>
          <For each={rows()}>
            {(r, i) => (
              <button
                type="button"
                aria-label={r.label + " · " + p.format(r.total)}
                aria-pressed={pinned() === i() ? "true" : "false"}
                class="relative flex min-w-0 flex-1 flex-col items-center gap-2 pt-1.5 outline-none focus-key:underline"
                onPointerEnter={() => {
                  hover(i());
                  show(true);
                }}
                onFocus={() => {
                  hover(i());
                  show(true);
                }}
                onBlur={() => {
                  hover(undefined);
                  show(false);
                }}
                onClick={() => select(i())}
              >
                <span
                  class="flex h-[8.25rem] w-5 max-w-full flex-col-reverse overflow-hidden rounded-t-md motion-safe:transition-opacity motion-safe:duration-100"
                  style={{ opacity: current() && active() !== i() ? 0.72 : 1 }}
                >
                  <For each={columns()}>
                    {(_, j) => (
                      <span
                        class="block border-t border-card motion-safe:transition-[height] motion-safe:duration-300"
                        style={{
                          height: (100 * r.values[j()]) / max() + "%",
                          background: color(j()),
                          "border-width": r.values[j()] ? "1px 0 0" : "0",
                        }}
                      />
                    )}
                  </For>
                </span>
                <span class="max-w-full truncate text-ui-xs text-muted-foreground">{r.label}</span>
              </button>
            )}
          </For>
          <Show when={tip() && current()}>
            {(r) => (
              <div
                role="tooltip"
                class="pointer-events-none absolute top-1 z-10 grid max-w-[80%] gap-1 rounded-lg border border-border/60 bg-popover p-2.5 text-popover-foreground shadow-surface w-max motion-safe:transition-[left,transform] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-100 motion-safe:ease-out "
                style={{
                  left: (active() ?? 0) < rows().length / 2 ? "100%" : "0",
                  transform: (active() ?? 0) < rows().length / 2 ? "translateX(-100%)" : "none",
                }}
              >
                <strong class="font-medium">
                  {r().label} · {p.format(r().total)}
                </strong>
                <For each={columns()}>
                  {(v, i) => (
                    <span class="flex items-center gap-2">
                      <span class="size-2 rounded-sm" style={{ background: color(i()) }} />
                      {v}
                      <span class="ms-auto">{p.format(r().values[i()])}</span>
                    </span>
                  )}
                </For>
              </div>
            )}
          </Show>
        </div>
      </div>
      <div class="overflow-x-auto max-sm:[&_th]:px-1.5 max-sm:[&_td]:px-1.5 max-sm:[&_table]:text-ui-xs">
        <table class="w-full text-end">
          <thead class="text-ui-xs text-muted-foreground">
            <tr class="border-y border-border/70">
              <th class="px-4 py-2 text-start font-normal">{axis() ?? p.title}</th>
              <th class="px-2 font-normal text-end">{p.measures[metric()]}</th>
              <For each={columns()}>
                {(v, j) => (
                  <th class="whitespace-nowrap px-3 text-end font-normal">
                    <span
                      class="me-1.5 inline-block size-2 rounded-sm"
                      style={{ background: color(j()) }}
                    />
                    {v}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={rows()}>
              {(r, i) => (
                <tr
                  class="border-b border-border/50 last:border-none motion-safe:transition-colors"
                  data-active={active() === i()}
                  style={{ background: active() === i() ? "var(--muted)" : undefined }}
                  onPointerEnter={() => hover(i())}
                  onPointerLeave={() => hover(undefined)}
                >
                  <th scope="row" class="px-4 text-start font-normal">
                    <button
                      type="button"
                      class="py-2 outline-none focus-key:underline"
                      aria-pressed={pinned() === i() ? "true" : "false"}
                      onFocus={() => hover(i())}
                      onBlur={() => hover(undefined)}
                      onClick={() => select(i())}
                    >
                      {r.label}
                    </button>
                  </th>
                  <td class="px-2">{p.format(r.total)}</td>
                  <For each={r.values}>
                    {(v) => <td class="px-3 text-muted-foreground">{p.format(v)}</td>}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </section>
  );
}
