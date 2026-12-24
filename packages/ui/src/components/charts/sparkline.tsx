import { createMemo, createSignal, createUniqueId, Show } from "solid-js";
import { scaleLinear } from "d3-scale";
import { area as d3area, curveMonotoneX, line as d3line } from "d3-shape";
import { cn } from "../../lib/utils";
import { chartVars, createParentSize, formatNumber, isFiniteNumber, num, type Row } from "./chart";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface SparklineProps {
  /** Numbers, or rows with `dataKey`. */
  data: readonly number[] | readonly Row[];
  dataKey?: string;
  /** Draw a line, filled area, or bars. Default `"area"`. */
  variant?: "line" | "area" | "bar";
  /** Default: the success colour when the series ends higher than it starts, the destructive colour when lower. */
  color?: string;
  /** Colour by trend instead of `chart-1`. Default true. */
  trendColor?: boolean;
  /** Height in px. Width follows the container unless set. Default 32. */
  height?: number;
  width?: number;
  /** Default 1.5. */
  strokeWidth?: number;
  /** Dot at the last point. Default true for line and area. */
  endDot?: boolean;
  /** Show a dot and the value under the pointer. Default true. */
  interactive?: boolean;
  /** Formats the hovered value and the description. */
  formatValue?: (value: number) => string;
  /** Includes zero on the value axis (bars always do). */
  includeZero?: boolean;
  /** Name for assistive technology, e.g. "BTC, 30 days". */
  "aria-label"?: string;
  class?: string;
}

/** A word-sized trend with no axes, for tables, stat cards and tickers. */
export function Sparkline(props: SparklineProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const id = createUniqueId().replace(/[^a-zA-Z0-9_-]/g, "");
  let box: HTMLDivElement | undefined;
  const size = createParentSize(() => box);
  const [hover, setHover] = createSignal<number | null>(null);

  const values = createMemo(() =>
    props.data.map((d) => (typeof d === "number" ? d : num((d as Row)[props.dataKey ?? "value"]))),
  );
  const width = () => props.width ?? size.width();
  const height = () => props.height ?? 32;
  const variant = () => props.variant ?? "area";
  const pad = 2;
  const color = createMemo(() => {
    if (props.color) return props.color;
    if (props.trendColor === false) return "var(--chart-1)";
    const v = values().filter(isFiniteNumber);
    if (v.length < 2) return chartVars.neutral;
    return v[v.length - 1] >= v[0] ? chartVars.positive : chartVars.negative;
  });
  const x = createMemo(() => {
    const n = values().length;
    if (variant() === "bar") return (i: number) => pad + ((width() - pad * 2) / Math.max(1, n)) * (i + 0.5);
    return (i: number) => pad + (n > 1 ? ((width() - pad * 2) * i) / (n - 1) : 0);
  });
  const y = createMemo(() => {
    const v = values().filter(isFiniteNumber);
    let lo = Math.min(...v);
    let hi = Math.max(...v);
    if (props.includeZero || variant() === "bar") {
      lo = Math.min(0, lo);
      hi = Math.max(0, hi);
    }
    if (!Number.isFinite(lo)) [lo, hi] = [0, 1];
    if (lo === hi) [lo, hi] = [lo - 1, hi + 1];
    return scaleLinear().domain([lo, hi]).range([height() - pad, pad]);
  });
  const points = createMemo(() => values().map((v, i) => [i, v] as const).filter(([, v]) => isFiniteNumber(v)));
  const linePath = createMemo(
    () =>
      d3line<readonly [number, number]>()
        .x(([i]) => x()(i))
        .y(([, v]) => y()(v))
        .curve(curveMonotoneX)(points()) ?? "",
  );
  const areaPath = createMemo(
    () =>
      d3area<readonly [number, number]>()
        .x(([i]) => x()(i))
        .y0(height())
        .y1(([, v]) => y()(v))
        .curve(curveMonotoneX)(points()) ?? "",
  );
  const bars = createMemo(() => {
    const n = values().length;
    const slot = (width() - pad * 2) / Math.max(1, n);
    const w = Math.max(1, slot * 0.7);
    const zero = y()(0);
    return points().map(([i, v]) => ({ i, x: x()(i) - w / 2, y: Math.min(zero, y()(v)), w, h: Math.max(1, Math.abs(y()(v) - zero)), v }));
  });
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  const description = createMemo(() => {
    const v = values().filter(isFiniteNumber);
    if (!v.length) return labels().noData;
    const first = v[0];
    const last = v[v.length - 1];
    const change = first !== 0 ? ((last - first) / Math.abs(first)) * 100 : 0;
    return labels().trend(fmt(first), fmt(last), new Intl.NumberFormat(locale(), { style: "percent", maximumFractionDigits: 1, signDisplay: "always" }).format(change / 100), fmt(Math.min(...v)), fmt(Math.max(...v)));
  });
  const active = createMemo(() => {
    const i = hover();
    if (i == null) return null;
    const v = values()[i];
    return isFiniteNumber(v) ? { i, v, cx: x()(i), cy: y()(v) } : null;
  });
  function onMove(e: PointerEvent) {
    if (props.interactive === false || !box) return;
    const r = box.getBoundingClientRect();
    const n = values().length;
    if (!n) return;
    const px = e.clientX - r.left;
    const i = variant() === "bar" ? Math.floor(((px - pad) / (width() - pad * 2)) * n) : Math.round(((px - pad) / (width() - pad * 2)) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  }
  const last = () => {
    const p = points();
    return p.length ? p[p.length - 1] : null;
  };

  return (
    <div
      ref={box}
      data-slot="sparkline"
      role="img"
      aria-label={`${props["aria-label"] ? `${props["aria-label"]}: ` : ""}${description()}`}
      class={cn("relative inline-block w-full min-w-12 align-middle", props.class)}
      style={{ height: `${height()}px`, width: props.width != null ? `${props.width}px` : undefined }}
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <Show when={width() > 0}>
        <svg width={width()} height={height()} class="block overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stop-color={color()} stop-opacity={0.28} />
              <stop offset="100%" stop-color={color()} stop-opacity={0} />
            </linearGradient>
          </defs>
          <Show
            when={variant() !== "bar"}
            fallback={bars().map((b) => (
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={Math.min(1.5, b.w / 2)}
                fill={b.v >= 0 ? (props.color ?? (props.trendColor === false ? color() : chartVars.positive)) : (props.color ?? chartVars.negative)}
                style={{ opacity: hover() == null || hover() === b.i ? 1 : 0.4 }}
                class="transition-opacity duration-quick"
              />
            ))}
          >
            <Show when={variant() === "area"}>
              <path d={areaPath()} fill={`url(#${id}-fill)`} />
            </Show>
            <path d={linePath()} fill="none" stroke={color()} stroke-width={props.strokeWidth ?? 1.5} stroke-linecap="round" stroke-linejoin="round" />
            <Show when={props.endDot !== false && !active() && last()}>
              {(p) => <circle cx={x()(p()[0])} cy={y()(p()[1])} r={2.5} fill={color()} />}
            </Show>
            <Show when={active()}>
              {(a) => (
                <>
                  <line x1={a().cx} x2={a().cx} y1={0} y2={height()} stroke={chartVars.crosshair} />
                  <circle cx={a().cx} cy={a().cy} r={3} fill={color()} stroke={chartVars.surface} stroke-width={1.5} />
                </>
              )}
            </Show>
          </Show>
        </svg>
        <Show when={active()}>
          {(a) => (
            <div
              aria-hidden="true"
              class="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-100 motion-safe:ease-out motion-safe:transition-[left] pointer-events-none absolute bottom-full z-10 mb-1 -translate-x-1/2 rounded-control-sm border border-border bg-popover text-popover-foreground shadow-surface px-1.5 py-0.5 text-ui-2xs font-medium whitespace-nowrap text-popover-foreground tabular-nums"
              style={{ left: `${a().cx}px` }}
            >
              {fmt(a().v)}
            </div>
          )}
        </Show>
      </Show>
    </div>
  );
}
