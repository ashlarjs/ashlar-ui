import { For, Show, createMemo, createSignal, createUniqueId } from "solid-js";

type Series = { label: string; values: readonly (number | undefined)[]; comparison?: boolean };
type PlotProps = {
  title: string;
  labels: readonly string[];
  series: readonly Series[];
  mode: "bars" | "line" | "area" | "sparkline";
  format: (value: number) => string;
  headline?: string;
  delta?: string;
  tone?: "up" | "down";
  caption?: string;
};
export function SeriesPlot(p: PlotProps) {
  const gradient = createUniqueId();
  const [cursor, set] = createSignal<number>();
  const count = () => p.labels.length;
  const small = () => p.mode === "sparkline";
  const bars = () => p.mode === "bars";
  const i = () => Math.min(count() - 1, cursor() ?? 0);
  const extent = createMemo(() => {
    const values = p.series.flatMap((s) => s.values.filter((n): n is number => Number.isFinite(n)));
    const lo = Math.min(0, ...values),
      hi = Math.max(0, ...values);
    // Three ticks with round endpoints, including negative comparisons.
    if (hi === lo) return { lo: 0, hi: 1 };
    const unit = 10 ** Math.floor(Math.log10((hi - lo) / 2));
    const step =
      [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10]
        .map((n) => n * unit)
        .find((n) => n >= (hi - lo) / 2) ?? 10 * unit;
    if (lo === 0) return { lo, hi: step * 2 };
    if (hi === 0) return { lo: -step * 2, hi };
    return { lo, hi };
  });
  const frac = (j: number) =>
    count() <= 1 ? 0.5 : bars() ? (j + 0.5) / count() : j / (count() - 1);
  const x = (j: number) => frac(j) * 500;
  const y = (v: number) => 4 + (120 * (extent().hi - v)) / (extent().hi - extent().lo);
  const color = (s: Series, j: number) =>
    s.comparison
      ? "var(--muted-foreground)"
      : "var(--chart-" + [3, 6, 2, 1, 7, 8, 5, 4][j % 8] + ")";
  function path(s: Series, area = false) {
    let out = "",
      first = -1;
    for (let j = 0; j < count(); j++) {
      const v = s.values[j];
      if (v === undefined || !Number.isFinite(v)) continue;
      if (first < 0) first = j;
      out += (j === first || !Number.isFinite(s.values[j - 1]) ? "M" : "L") + x(j) + " " + y(v);
      if (area && !Number.isFinite(s.values[j + 1])) {
        out += "L" + x(j) + " " + y(0) + "L" + x(first) + " " + y(0) + "Z";
        first = -1;
      }
    }
    return out;
  }
  const entries = createMemo(() =>
    p.series
      .map((s, j) => ({ s, j, v: s.values[i()] }))
      .filter((e) => Number.isFinite(e.v))
      .sort(
        (a, b) => Number(a.s.comparison ?? false) - Number(b.s.comparison ?? false) || b.v! - a.v!,
      ),
  );
  const summary = () =>
    [p.labels[i()], ...entries().map((e) => e.s.label + " " + p.format(e.v!))].join(" · ");
  function move(e: PointerEvent & { currentTarget: HTMLElement }) {
    const r = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - r.left) / Math.max(1, r.width);
    set(
      Math.max(
        0,
        Math.min(count() - 1, bars() ? Math.floor(f * count()) : Math.round(f * (count() - 1))),
      ),
    );
  }
  return (
    <section
      data-visualization="series"
      aria-label={p.title}
      class="min-w-0 rounded-xl bg-card p-4 text-ui-sm text-foreground border border-border/70 shadow-sm"
    >
      <div class="font-medium text-muted-foreground">{p.title}</div>
      <Show when={count()}>
        <div class="mt-1 flex flex-wrap items-center gap-2 tabular-nums">
          <strong class={small() ? "text-ui font-medium" : "text-2xl font-medium tracking-tight"}>
            {p.headline}
          </strong>
          <Show when={p.delta}>
            <span
              class="rounded-md bg-muted px-1.5 py-0.5 text-ui-sm data-[tone=up]:bg-success/10 data-[tone=up]:text-success-text data-[tone=down]:bg-destructive/10 data-[tone=down]:text-destructive-text"
              data-tone={p.tone}
            >
              {p.delta}
            </span>
          </Show>
        </div>
        <div class="mt-4 flex min-w-0 gap-2 tabular-nums">
          <Show when={!small()}>
            <div class="flex h-36 max-w-[28%] flex-col justify-between text-end text-ui-xs text-muted-foreground">
              <For each={[1, 0.5, 0]}>
                {(a) => (
                  <span class="truncate">
                    {p.format(extent().lo + a * (extent().hi - extent().lo))}
                  </span>
                )}
              </For>
            </div>
          </Show>
          <div class="min-w-0 flex-1">
            <div
              role="slider"
              tabindex="0"
              aria-label={p.title}
              aria-valuemin={1}
              aria-valuemax={count()}
              aria-valuenow={i() + 1}
              aria-valuetext={summary()}
              class={[
                "relative touch-pan-y outline-none focus-key:bg-muted/40",
                small() ? "h-12" : "h-36",
              ]}
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                move(e);
              }}
              onPointerCancel={() => set(undefined)}
              onPointerMove={(e) => {
                if (e.isPrimary) move(e);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") set(undefined);
              }}
              onFocus={() => {
                if (cursor() === undefined) set(count() - 1);
              }}
              onBlur={() => set(undefined)}
              onKeyDown={(e) => {
                const next: Record<string, number | undefined> = {
                  ArrowLeft: i() - 1,
                  ArrowDown: i() - 1,
                  ArrowRight: i() + 1,
                  ArrowUp: i() + 1,
                  Home: 0,
                  End: count() - 1,
                };
                if (e.key === "Escape") set(undefined);
                else if (Object.hasOwn(next, e.key)) {
                  e.preventDefault();
                  set(Math.max(0, Math.min(count() - 1, next[e.key]!)));
                }
              }}
            >
              <svg
                class="absolute inset-0 size-full overflow-visible"
                aria-hidden="true"
                viewBox="0 0 500 128"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                    <stop stop-color="var(--chart-3)" stop-opacity=".18" />
                    <stop offset="1" stop-color="var(--chart-3)" stop-opacity=".015" />
                  </linearGradient>
                </defs>
                <Show when={!small()}>
                  <For each={[4, 64, 124]}>
                    {(v) => (
                      <line
                        x2="500"
                        y1={v}
                        y2={v}
                        stroke="currentColor"
                        opacity=".075"
                        vector-effect="non-scaling-stroke"
                      />
                    )}
                  </For>
                </Show>
                <g data-plot-body="">
                  <For each={p.series}>
                    {(s, j) => (
                      <>
                        <Show when={!s.comparison && (small() || p.mode === "area")}>
                          <path d={path(s, true)} fill={"url(#" + gradient + ")"} />
                        </Show>
                        <Show
                          when={bars() && !s.comparison}
                          fallback={
                            <path
                              d={path(s)}
                              fill="none"
                              stroke={color(s, j())}
                              stroke-width={s.comparison ? 1 : 1.5}
                              stroke-linejoin="round"
                              stroke-dasharray={s.comparison ? "3 3" : undefined}
                              vector-effect="non-scaling-stroke"
                            />
                          }
                        >
                          <For each={s.values}>
                            {(v, k) => (
                              <Show when={Number.isFinite(v)}>
                                <rect
                                  x={x(k()) - 165 / count()}
                                  width={330 / count()}
                                  y={Math.min(y(0), y(v!))}
                                  height={Math.abs(y(v!) - y(0))}
                                  rx="3"
                                  fill={color(s, j())}
                                  opacity={cursor() === undefined || i() === k() ? 1 : 0.72}
                                  class="motion-safe:transition-opacity"
                                />
                              </Show>
                            )}
                          </For>
                        </Show>
                      </>
                    )}
                  </For>
                </g>
                <Show when={cursor() !== undefined || count() === 1}>
                  <line
                    x1={x(i())}
                    x2={x(i())}
                    y2="128"
                    stroke="currentColor"
                    opacity=".25"
                    vector-effect="non-scaling-stroke"
                  />
                </Show>
              </svg>
              <Show when={cursor() !== undefined || count() === 1}>
                <For each={entries()}>
                  {(e) => (
                    <span
                      class="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card"
                      style={{
                        left: frac(i()) * 100 + "%",
                        top: (y(e.v!) / 128) * 100 + "%",
                        background: color(e.s, e.j),
                      }}
                    />
                  )}
                </For>
              </Show>
              <Show when={cursor() !== undefined}>
                <div
                  role="tooltip"
                  class="pointer-events-none absolute top-0 z-10 grid max-w-[75%] gap-1 rounded-lg bg-popover p-2.5 text-ui-sm text-popover-foreground border border-border/60 shadow-surface w-max motion-safe:transition-[left,transform] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-100 motion-safe:ease-out"
                  style={{
                    left: frac(i()) < 0.5 ? "100%" : "0",
                    transform: frac(i()) < 0.5 ? "translateX(-100%)" : "none",
                  }}
                >
                  <strong class="font-medium">{p.labels[i()]}</strong>
                  <For each={entries()}>
                    {(e) => (
                      <div class="flex items-center gap-2">
                        <span
                          class="size-2 shrink-0 rounded-full"
                          style={{ background: color(e.s, e.j) }}
                        />
                        <span class="truncate text-muted-foreground">{e.s.label}</span>
                        <span class="ms-auto">{p.format(e.v!)}</span>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
            <Show when={!small()}>
              <div class="mt-1 flex justify-between gap-1 text-ui-xs text-muted-foreground">
                <For each={[...new Set([0, Math.floor(count() / 2), count() - 1])]}>
                  {(j) => <span class="truncate">{p.labels[j]}</span>}
                </For>
              </div>
            </Show>
          </div>
        </div>
      </Show>
      <Show when={p.caption}>
        <footer class="-mx-4 mt-3 border-t border-border/60 px-4 pt-2 text-muted-foreground">
          {p.caption}
        </footer>
      </Show>
    </section>
  );
}
