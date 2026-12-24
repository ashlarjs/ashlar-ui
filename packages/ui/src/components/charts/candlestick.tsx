import { createMemo, For } from "solid-js";
import { chartVars, isFiniteNumber, num, useChart, useChartHover, type Row } from "./chart";
import { useLabels } from "../locale-provider";

export interface CandlestickProps {
  openKey?: string;
  highKey?: string;
  lowKey?: string;
  closeKey?: string;
  /** Candles that close at or above their open. Default: the success colour. */
  positiveFill?: string;
  /** Candles that close below their open. Default: the destructive colour. */
  negativeFill?: string;
  /** Body width as a share of each slot, 0–1. Default 0.7. */
  widthRatio?: number;
  /** Opacity of the other candles while one is hovered. Default 0.4. */
  fadedOpacity?: number;
  /** Value axis. Default `"left"`. */
  yAxisId?: string;
  /** Name in the legend. Default `"Price"`. */
  label?: string;
}

/** Open, high, low and close per row as candles: a body between open and close, a wick from low to high. */
export function Candlestick(props: CandlestickProps) {
  const chart = useChart();
  const hover = useChartHover();
  const keys = () => ({
    open: props.openKey ?? "open",
    high: props.highKey ?? "high",
    low: props.lowKey ?? "low",
    close: props.closeKey ?? "close",
  });
  const up = () => props.positiveFill ?? chartVars.positive;
  const down = () => props.negativeFill ?? chartVars.negative;
  chart.register(() => {
    const k = keys();
    return {
      dataKey: k.close,
      kind: "candle",
      label: props.label ?? chart.labels().price,
      color: up(),
      yAxisId: props.yAxisId,
      domainKeys: [k.high, k.low, k.open],
      tooltipRows: (row: Row) => {
        const color = num(row[k.close]) >= num(row[k.open]) ? up() : down();
        const f = (key: string) => {
          const v = num(row[key]);
          return isFiniteNumber(v) ? chart.formatValue(v) : "–";
        };
        return [
          { label: chart.labels().open, value: f(k.open), color },
          { label: chart.labels().high, value: f(k.high) },
          { label: chart.labels().low, value: f(k.low) },
          { label: chart.labels().close, value: f(k.close) },
        ];
      },
    };
  });

  const candles = createMemo(() => {
    const k = keys();
    const y = chart.yScale(props.yAxisId);
    const slot = chart.bandwidth() / 0.72;
    const w = Math.max(1, slot * (props.widthRatio ?? 0.7));
    const reveal = chart.reveal();
    const n = chart.data().length;
    return chart.data().flatMap((row, i) => {
      const o = num(row[k.open]);
      const h = num(row[k.high]);
      const l = num(row[k.low]);
      const c = num(row[k.close]);
      if (![o, h, l, c].every(isFiniteNumber)) return [];
      const t = Math.max(0, Math.min(1, reveal * 1.5 - (i / Math.max(1, n)) * 0.5));
      const cx = chart.x(row);
      const top = y(Math.max(o, c));
      const bottom = y(Math.min(o, c));
      return [
        {
          i,
          cx,
          x: cx - w / 2,
          w,
          bodyY: top,
          bodyH: Math.max(1, bottom - top),
          wickTop: y(h),
          wickBottom: y(l),
          fill: c >= o ? up() : down(),
          t,
        },
      ];
    });
  });
  const opacity = (i: number, t: number) => {
    const h = hover.index();
    return (h == null || h === i ? 1 : (props.fadedOpacity ?? 0.4)) * t;
  };

  return (
    <g data-slot="chart-candlestick">
      <For each={candles()} keyed={(c) => c.i}>
        {(c) => (
          <g fill={c().fill} stroke={c().fill} style={{ opacity: opacity(c().i, c().t) }} class="transition-opacity duration-quick ease-ash motion-reduce:transition-none">
            <line x1={c().cx} x2={c().cx} y1={c().wickTop} y2={c().wickBottom} stroke-width={1} shape-rendering="crispEdges" />
            <rect x={c().x} y={c().bodyY} width={c().w} height={c().bodyH} rx={Math.min(1.5, c().w / 4)} stroke="none" />
          </g>
        )}
      </For>
    </g>
  );
}
