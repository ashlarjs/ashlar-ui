import { createMemo, createSignal, onSettled, Show, untrack } from "solid-js";
import { reducedMotion } from "../../lib/motion";
import { CartesianChart, chartVars, formatDate, isFiniteNumber, num, toDate, useChart, type CartesianChartProps, type CartesianRootOptions } from "./chart";
import { Line, type LineProps } from "./line";
import { useFormatLocale } from "../locale-provider";

export { Grid, type GridProps } from "./grid";
export { XAxis, YAxis, type XAxisProps, type YAxisProps } from "./axis";
export { ChartTooltip, type ChartTooltipProps } from "./tooltip";

export interface LiveLineChartProps extends Omit<CartesianChartProps, "xDomain"> {
  /** How much time the plot shows, in ms. Default 60 000. */
  window?: number;
  /** Scroll smoothly between updates instead of jumping when a point arrives. Default true (off under reduced motion). */
  smooth?: boolean;
}

const TIME: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", second: "2-digit" };

const OPTIONS: CartesianRootOptions = {
  xKind: "time",
  defaultMargin: { top: 16, right: 52, bottom: 36, left: 12 },
  domainMode: "floating",
};

/**
 * A streaming time series in a moving window. Append rows to `data` as ticks arrive; the window
 * scrolls with the clock and older rows slide out of view (trim them yourself to bound memory).
 */
export function LiveLineChart(props: LiveLineChartProps) {
  const locale = useFormatLocale();
  const [now, setNow] = createSignal(Date.now());
  const smooth = () => props.smooth !== false && !reducedMotion();
  onSettled(() => {
    if (!untrack(smooth)) return;
    let frame = 0;
    const tick = () => {
      if (!document.hidden) setNow(Date.now());
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });
  const xDomain = createMemo<[Date, Date]>(() => {
    const span = props.window ?? 60_000;
    let end: number;
    if (smooth()) end = now();
    else {
      const rows = props.data;
      end = rows.length ? toDate(rows[rows.length - 1][props.xDataKey ?? "date"]).getTime() : Date.now();
    }
    return [new Date(end - span), new Date(end)];
  });
  return <CartesianChart formatX={(v) => formatDate(v as Date, locale(), TIME)} {...props} xDomain={xDomain()} animate={false} options={OPTIONS} />;
}

export type LiveLineProps = Omit<LineProps, "fadeEdges" | "showHighlight">;

/** The streaming line: fades in from the left and ends in a pulsing dot at the latest value. */
export function LiveLine(props: LiveLineProps) {
  const chart = useChart();
  const last = createMemo(() => {
    const rows = chart.data();
    for (let i = rows.length - 1; i >= 0; i--) {
      const v = num(rows[i][props.dataKey]);
      if (isFiniteNumber(v)) return { x: chart.x(rows[i]), y: chart.yScale(props.yAxisId)(v), v, row: rows[i] };
    }
    return null;
  });
  const color = () => chart.seriesOf(props.dataKey)?.color ?? "var(--chart-1)";
  return (
    <>
      <g clip-path={`url(#${chart.id}-plot)`}>
        <Line {...props} fadeEdges="left" showHighlight={false} />
      </g>
      <Show when={last()}>
        {(p) => (
          <g pointer-events="none" transform={`translate(${p().x},${p().y})`}>
            <circle r={8} fill={color()} opacity={0.25} class="origin-center animate-ping motion-reduce:animate-none" style={{ "transform-box": "fill-box" }} />
            <circle r={3.5} fill={color()} stroke={chartVars.surface} stroke-width={1.5} />
            <line x1={4} x2={chart.innerWidth() - p().x + 6} y1={0} y2={0} stroke={color()} stroke-dasharray="2 3" opacity={0.6} />
            <text x={chart.innerWidth() - p().x + 10} dominant-baseline="middle" class="text-ui-2xs font-medium tabular-nums" fill={color()}>
              {chart.formatValue(p().v, chart.seriesOf(props.dataKey), p().row)}
            </text>
          </g>
        )}
      </Show>
    </>
  );
}
