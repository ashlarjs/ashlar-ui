import { CartesianChart, type CartesianChartProps, type CartesianRootOptions } from "./chart";

export { Candlestick, type CandlestickProps } from "./candlestick";
export { Bar, type BarProps } from "./bar";
export { Line, type LineProps } from "./line";
export { Grid, type GridProps } from "./grid";
export { XAxis, YAxis, type XAxisProps, type YAxisProps } from "./axis";
export { ChartTooltip, ChartCrosshair, TooltipContent, type ChartTooltipProps, type TooltipRow } from "./tooltip";

/** One row per period: `date`, `open`, `high`, `low`, `close`, and optionally `volume`. */
export interface OHLCDataPoint {
  date: Date | string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
  [key: string]: unknown;
}

export type CandlestickChartProps = CartesianChartProps;

const OPTIONS: CartesianRootOptions = {
  xKind: "time",
  defaultMargin: { top: 16, right: 52, bottom: 36, left: 12 },
  domainMode: "floating",
};

/**
 * Price action as candles. The value axis fits the price range rather than starting at zero; put
 * `YAxis orientation="right"` on it like a trading terminal.
 */
export function CandlestickChart(props: CandlestickChartProps) {
  return <CartesianChart {...props} options={OPTIONS} />;
}
