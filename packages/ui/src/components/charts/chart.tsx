import type { JSX } from "@solidjs/web";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  onCleanup,
  onSettled,
  Show,
  untrack,
  useContext,
  type Accessor,
} from "solid-js";
import { scaleBand, scaleLinear, scaleTime, type ScaleBand, type ScaleLinear, type ScaleTime } from "d3-scale";
import { animate } from "motion";
import { cn } from "../../lib/utils";
import { DURATION, EASE_OUT, FADE_REDUCED, reducedMotion } from "../../lib/motion";
import {
  applyYDomainOverride,
  chartColor,
  decimateTimeSeries,
  formatLongDate,
  formatShortDate,
  formatNumber,
  isFiniteNumber,
  maxRenderPointsForWidth,
  nearestIndex,
  num,
  numericExtent,
  resolveDomain,
  toDate,
  type DomainMode,
  type Margin,
  type Row,
  type YDomain,
  type YDomainOverride,
} from "./chart-utils";
import { useFormatLocale, useLabels } from "../locale-provider";
import type { UiMessages } from "../locale-provider";

export * from "./chart-utils";

/* ------------------------------------------------------------------------------------------------
 * Parent size
 * ---------------------------------------------------------------------------------------------- */

/** Tracks an element's content box. Zero until the first measure, which runs after mount. */
export function createParentSize(el: Accessor<HTMLElement | undefined>) {
  const [width, setWidth] = createSignal(0);
  const [height, setHeight] = createSignal(0);
  onSettled(() => {
    const node = el();
    if (!node) return;
    const measure = () => {
      const r = node.getBoundingClientRect();
      setWidth(Math.round(r.width));
      setHeight(Math.round(r.height));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  });
  return { width, height };
}

/* ------------------------------------------------------------------------------------------------
 * Series registration
 * ---------------------------------------------------------------------------------------------- */

export type SeriesKind = "line" | "area" | "bar" | "range" | "candle" | "point";

/** What a part tells the chart about itself when it registers. */
export interface SeriesConfig {
  dataKey: string;
  kind: SeriesKind;
  /** Name in tooltips, legends and announcements. Default: `dataKey`. */
  label?: string;
  /** Default: the next palette colour. */
  color?: string;
  /** Value axis the series is plotted on. Default `"left"`. */
  yAxisId?: string;
  /** More keys that stretch the value axis (band edges, high and low). */
  domainKeys?: string[];
  /** Joins the chart's stack when the chart is `stacked`. Default true for areas and bars. */
  stack?: boolean;
  /** Listed in the tooltip, legend and announcements. Default true. */
  tooltip?: boolean;
  /** Formats this series' values in the tooltip. */
  formatValue?: (value: number, row: Row) => string;
  /** Per-row colour, when a series colours its marks by row (gains and losses). */
  colorOf?: (row: Row, index: number) => string;
  /** Replaces this series' single tooltip row, e.g. open, high, low and close for a candle. */
  tooltipRows?: (row: Row) => { label: string; value: string; color?: string }[];
}

export interface ResolvedSeries extends SeriesConfig {
  color: string;
  label: string;
  yAxisId: string;
  index: number;
}

/* ------------------------------------------------------------------------------------------------
 * Contexts
 * ---------------------------------------------------------------------------------------------- */

export type XKind = "time" | "band" | "linear";

export interface ChartContextValue {
  /** Unique per chart, for SVG defs. */
  id: string;
  data: Accessor<Row[]>;
  /** Decimated rows for drawing paths; equal to `data` when it already fits. */
  renderData: Accessor<Row[]>;
  width: Accessor<number>;
  height: Accessor<number>;
  innerWidth: Accessor<number>;
  innerHeight: Accessor<number>;
  margin: Accessor<Margin>;
  xKind: XKind;
  xDataKey: Accessor<string>;
  /** Raw x value of a row: a Date on time charts, the category on band charts. */
  xValue: (row: Row) => unknown;
  /** Pixel centre of a row along x. */
  x: (row: Row) => number;
  /** Pixel x of every row, ascending, for hit testing. */
  xs: Accessor<number[]>;
  xScale: Accessor<ScaleTime<number, number> | ScaleBand<string> | ScaleLinear<number, number>>;
  /** Width of a category (band) or of one data step (time). */
  bandwidth: Accessor<number>;
  yScale: (axisId?: string) => ScaleLinear<number, number>;
  axisIds: Accessor<string[]>;
  series: Accessor<ResolvedSeries[]>;
  /** Series currently drawn (registered and not hidden from the legend). */
  visibleSeries: Accessor<ResolvedSeries[]>;
  seriesOf: (dataKey: string) => ResolvedSeries | undefined;
  register: (config: () => SeriesConfig) => void;
  stacked: Accessor<boolean>;
  /** Lower and upper value per row for a stacked series; undefined when not stacked. */
  stackOf: (dataKey: string) => { lo: number[]; hi: number[] } | undefined;
  hidden: Accessor<Set<string>>;
  toggleHidden: (dataKey: string) => void;
  /** Adds HTML on top of the plot (`overlay`) or below it (`footer`). */
  registerSlot: (slot: "overlay" | "footer", render: () => JSX.Element) => void;
  /** 0 → 1 while the chart reveals itself on first paint. */
  reveal: Accessor<number>;
  /** False under reduced motion or `animate={false}`. */
  animated: Accessor<boolean>;
  formatX: (value: unknown) => string;
  formatXShort: (value: unknown) => string;
  formatValue: (value: number, series?: ResolvedSeries, row?: Row) => string;
  container: Accessor<HTMLDivElement | undefined>;
  /** The locale numbers and dates are formatted in (the LocaleProvider's, by default). */
  locale: Accessor<string>;
  /** The chart words from the LocaleProvider. */
  labels: Accessor<UiMessages["chart"]>;
}

const ChartContext = createContext<ChartContextValue | null>(null);

/** The layout and series of the nearest chart. Throws outside one. */
export function useChart(): ChartContextValue {
  const ctx = useContext(ChartContext);
  if (!ctx) throw new Error("Chart parts must be rendered inside a chart.");
  return ctx;
}

export type HoverSource = "pointer" | "keyboard";

/**
 * Pointer and keyboard state. Kept apart from the layout so moving over the plot only re-runs what
 * reads it: the tooltip, crosshair, and the hovered mark.
 */
export interface ChartHoverValue {
  index: Accessor<number | null>;
  source: Accessor<HoverSource>;
  setIndex: (index: number | null, source?: HoverSource) => void;
  /** Pointer position inside the plot, in plot coordinates. */
  pointer: Accessor<{ x: number; y: number } | null>;
  /** Series the legend is pointing at; others dim. */
  focusSeries: Accessor<string | null>;
  setFocusSeries: (dataKey: string | null) => void;
}

const ChartHoverContext = createContext<ChartHoverValue | null>(null);

export function useChartHover(): ChartHoverValue {
  const ctx = useContext(ChartHoverContext);
  if (!ctx) throw new Error("Chart parts must be rendered inside a chart.");
  return ctx;
}

export type ChartHoverStore = ChartHoverValue & { setPointer: (p: { x: number; y: number } | null) => void };

/** Hover state a chart root owns and shares with its parts. */
export function createHoverStore(): ChartHoverStore {
  const [index, setIndexSignal] = createSignal<number | null>(null);
  const [source, setSource] = createSignal<HoverSource>("pointer");
  const [pointer, setPointer] = createSignal<{ x: number; y: number } | null>(null);
  const [focusSeries, setFocusSeries] = createSignal<string | null>(null);
  return {
    index,
    source,
    setIndex: (i, src = "pointer") => {
      setSource(src);
      setIndexSignal(i);
    },
    pointer,
    setPointer,
    focusSeries,
    setFocusSeries,
  };
}

export const ChartHoverProvider = ChartHoverContext;
export const ChartProvider = ChartContext;

/** Opacity for a series given the legend focus: full when nothing or this series is focused. */
export function useSeriesDim(dataKey: () => string) {
  const hover = useChartHover();
  return () => {
    const f = hover.focusSeries();
    return f == null || f === dataKey() ? 1 : 0.25;
  };
}

/* ------------------------------------------------------------------------------------------------
 * Frame: the measured, focusable box every chart renders in
 * ---------------------------------------------------------------------------------------------- */

export interface ChartFrameProps {
  /** CSS aspect ratio of the plot. Default `"2 / 1"`. Ignored when `height` is set. */
  aspectRatio?: string;
  /** Fixed plot height in px. */
  height?: number;
  class?: string;
  style?: JSX.CSSProperties;
  /** Names the chart for assistive technology. */
  "aria-label"?: string;
  /** Longer description, e.g. the trend in words. */
  "aria-description"?: string;
}

/* ------------------------------------------------------------------------------------------------
 * Cartesian chart root
 * ---------------------------------------------------------------------------------------------- */

export interface CartesianChartProps extends ChartFrameProps {
  data: Row[];
  /** Key of the x value. Default `"date"` on time charts, `"name"` on band charts, `"x"` on linear. */
  xDataKey?: string;
  margin?: Partial<Margin>;
  /** Fix or adjust the value axis, e.g. `[0, 100]` or `([lo, hi]) => [lo, hi * 1.5]`. */
  yDomain?: YDomainOverride;
  /**
   * How the value axis treats zero: `zero` starts at zero for positive data, `include-zero` always
   * spans it, `floating` fits the data's own range (prices, equity). Default depends on the chart.
   */
  yDomainMode?: DomainMode;
  /** Per-axis domains when series use more than one `yAxisId`. */
  yDomains?: Record<string, YDomainOverride>;
  /** Fixed x range on time charts, e.g. a moving window for live data. */
  xDomain?: [Date, Date];
  /** Stack areas or bars on top of each other. */
  stacked?: boolean;
  /** Space between categories on band charts, 0–1. Default 0.24. */
  bandPadding?: number;
  /** Play the reveal on first paint. Default true (always off under reduced motion). */
  animate?: boolean;
  /** Formats x values in the tooltip and announcements. */
  formatX?: (value: unknown) => string;
  /** Formats the short date pill under the crosshair. Default: `formatX`, or "Mar 3". */
  formatXShort?: (value: unknown) => string;
  /** Formats values in the tooltip and announcements. */
  formatValue?: (value: number) => string;
  children?: JSX.Element;
}

export interface CartesianRootOptions {
  xKind: XKind;
  defaultMargin: Margin;
  domainMode: DomainMode;
}

const DEFAULT_X_KEY: Record<XKind, string> = { time: "date", band: "name", linear: "x" };

/** Shared shell for every x/y chart: measures, builds scales, owns hover and keyboard. */
export function CartesianChart(props: CartesianChartProps & { options: CartesianRootOptions }) {
  const id = createUniqueId().replace(/[^a-zA-Z0-9_-]/g, "");
  const xKind = untrack(() => props.options.xKind);
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  let container: HTMLDivElement | undefined;
  const [containerEl, setContainerEl] = createSignal<HTMLDivElement>();
  let plot: HTMLDivElement | undefined;
  const size = createParentSize(() => plot);

  const margin = createMemo<Margin>(
    () => ({ ...props.options.defaultMargin, ...props.margin }),
    { equals: (a: Margin, b: Margin) => a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left },
  );
  const innerWidth = createMemo(() => Math.max(0, size.width() - margin().left - margin().right));
  const innerHeight = createMemo(() => Math.max(0, size.height() - margin().top - margin().bottom));
  const xDataKey = createMemo(() => props.xDataKey ?? DEFAULT_X_KEY[xKind]);
  const data = createMemo(() => props.data ?? []);

  // --- series registry -----------------------------------------------------------------------
  // Parts register while they render, so these writes happen in an owned scope on purpose.
  const [entries, setEntries] = createSignal<(() => SeriesConfig)[]>([], { ownedWrite: true });
  const register = (config: () => SeriesConfig) => {
    setEntries((e) => [...e, config]);
    onCleanup(() => setEntries((e) => e.filter((c) => c !== config)));
  };
  const series = createMemo<ResolvedSeries[]>(() =>
    entries().map((get, index) => {
      const c = get();
      return { ...c, index, color: c.color ?? chartColor(index), label: c.label ?? c.dataKey, yAxisId: c.yAxisId ?? "left" };
    }),
  );
  const [hidden, setHidden] = createSignal<Set<string>>(new Set());
  const toggleHidden = (key: string) =>
    setHidden((h) => {
      const next = new Set(h);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const visibleSeries = createMemo(() => series().filter((s) => !hidden().has(s.dataKey)));
  const seriesOf = (key: string) => series().find((s) => s.dataKey === key);
  const stacked = () => !!props.stacked;

  // --- stacking --------------------------------------------------------------------------------
  const stacks = createMemo(() => {
    const out = new Map<string, { lo: number[]; hi: number[] }>();
    if (!props.stacked) return out;
    const rows = data();
    const pos = rows.map(() => 0);
    const neg = rows.map(() => 0);
    for (const s of visibleSeries()) {
      if (s.stack === false || (s.kind !== "area" && s.kind !== "bar")) continue;
      const lo: number[] = [];
      const hi: number[] = [];
      rows.forEach((row, i) => {
        const v = num(row[s.dataKey]);
        const value = Number.isFinite(v) ? v : 0;
        if (value >= 0) {
          lo.push(pos[i]);
          pos[i] += value;
          hi.push(pos[i]);
        } else {
          lo.push(neg[i]);
          neg[i] += value;
          hi.push(neg[i]);
        }
      });
      out.set(s.dataKey, { lo, hi });
    }
    return out;
  });
  const stackOf = (key: string) => stacks().get(key);

  // --- x ---------------------------------------------------------------------------------------
  const xValue = (row: Row) => {
    const v = row[xDataKey()];
    if (xKind === "time") return toDate(v);
    if (xKind === "linear") return num(v);
    return String(v);
  };
  const hasBars = createMemo(() => series().some((s) => s.kind === "bar" || s.kind === "candle"));
  const timeInset = createMemo(() => {
    if (xKind !== "time" || !hasBars()) return 0;
    const n = data().length;
    return n > 0 ? innerWidth() / n / 2 : 0;
  });
  const xScale = createMemo(() => {
    const rows = data();
    if (xKind === "band") {
      return scaleBand<string>()
        .domain(rows.map((r) => String(r[xDataKey()])))
        .range([0, innerWidth()])
        .paddingInner(props.bandPadding ?? 0.24)
        .paddingOuter((props.bandPadding ?? 0.24) / 2);
    }
    if (xKind === "linear") {
      let lo = Number.POSITIVE_INFINITY;
      let hi = Number.NEGATIVE_INFINITY;
      for (const r of rows) {
        const v = num(r[xDataKey()]);
        if (Number.isFinite(v)) {
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
      }
      if (!Number.isFinite(lo)) [lo, hi] = [0, 1];
      return scaleLinear().domain([lo, hi]).nice(6).range([0, innerWidth()]);
    }
    let lo = Number.POSITIVE_INFINITY;
    let hi = Number.NEGATIVE_INFINITY;
    if (props.xDomain) {
      lo = props.xDomain[0].getTime();
      hi = props.xDomain[1].getTime();
    } else {
      for (const r of rows) {
        const t = toDate(r[xDataKey()]).getTime();
        if (Number.isFinite(t)) {
          lo = Math.min(lo, t);
          hi = Math.max(hi, t);
        }
      }
    }
    if (!Number.isFinite(lo)) [lo, hi] = [0, 1];
    return scaleTime()
      .domain([new Date(lo), new Date(hi)])
      .range([timeInset(), innerWidth() - timeInset()]);
  });
  const x = (row: Row): number => {
    const scale = xScale();
    if (xKind === "band") {
      const band = scale as ScaleBand<string>;
      return (band(String(row[xDataKey()])) ?? 0) + band.bandwidth() / 2;
    }
    if (xKind === "linear") return (scale as ScaleLinear<number, number>)(num(row[xDataKey()]));
    return (scale as ScaleTime<number, number>)(toDate(row[xDataKey()]));
  };
  const xs = createMemo(() => data().map(x));
  const bandwidth = createMemo(() => {
    const scale = xScale();
    if (xKind === "band") return (scale as ScaleBand<string>).bandwidth();
    const n = data().length;
    return n > 0 ? (innerWidth() / n) * 0.72 : 0;
  });

  const renderData = createMemo(() => {
    const rows = data();
    if (xKind !== "time" || hasBars()) return rows;
    const keys = series().flatMap((s) => [s.dataKey, ...(s.domainKeys ?? [])]);
    return decimateTimeSeries(rows, maxRenderPointsForWidth(innerWidth()), keys);
  });

  // --- y ---------------------------------------------------------------------------------------
  const axisIds = createMemo(() => {
    const ids = [...new Set(visibleSeries().map((s) => s.yAxisId))];
    return ids.length ? ids : ["left"];
  });
  const domainMode = createMemo<DomainMode>(() => {
    if (props.yDomainMode) return props.yDomainMode;
    return props.options.domainMode === "zero" && hasBars() ? "include-zero" : props.options.domainMode;
  });
  const yScales = createMemo(() => {
    const out = new Map<string, ScaleLinear<number, number>>();
    const rows = props.xDomain
      ? data().filter((r) => {
          const t = toDate(r[xDataKey()]).getTime();
          return t >= props.xDomain![0].getTime() && t <= props.xDomain![1].getTime();
        })
      : data();
    for (const axisId of axisIds()) {
      const members = visibleSeries().filter((s) => s.yAxisId === axisId);
      let lo = Number.POSITIVE_INFINITY;
      let hi = Number.NEGATIVE_INFINITY;
      const stackMap = stacks();
      const plainKeys: string[] = [];
      for (const s of members) {
        const st = stackMap.get(s.dataKey);
        if (st) {
          for (const v of [...st.lo, ...st.hi]) {
            lo = Math.min(lo, v);
            hi = Math.max(hi, v);
          }
        } else plainKeys.push(s.dataKey);
        plainKeys.push(...(s.domainKeys ?? []));
      }
      const ext = numericExtent(rows, plainKeys);
      if (ext) {
        lo = Math.min(lo, ext[0]);
        hi = Math.max(hi, ext[1]);
      }
      const auto = resolveDomain(Number.isFinite(lo) ? [lo, hi] : null, domainMode());
      const override = props.yDomains?.[axisId] ?? (axisId === axisIds()[0] ? props.yDomain : undefined);
      const domain: YDomain = applyYDomainOverride(auto, override);
      const scale = scaleLinear().domain(domain).range([innerHeight(), 0]);
      if (!override) scale.nice(5);
      out.set(axisId, scale);
    }
    return out;
  });
  const yScale = (axisId = "left") => {
    const map = yScales();
    return map.get(axisId) ?? map.values().next().value ?? scaleLinear().range([innerHeight(), 0]);
  };

  // --- slots -----------------------------------------------------------------------------------
  const [overlays, setOverlays] = createSignal<(() => JSX.Element)[]>([], { ownedWrite: true });
  const [footers, setFooters] = createSignal<(() => JSX.Element)[]>([], { ownedWrite: true });
  const registerSlot = (slot: "overlay" | "footer", render: () => JSX.Element) => {
    const set = slot === "overlay" ? setOverlays : setFooters;
    set((list) => [...list, render]);
    onCleanup(() => set((list) => list.filter((r) => r !== render)));
  };

  // --- reveal ----------------------------------------------------------------------------------
  const animated = createMemo(() => props.animate !== false && !reducedMotion());
  const [reveal, setReveal] = createSignal(untrack(() => (props.animate === false ? 1 : 0)));
  let revealed = false;
  createEffect(
    () => innerWidth() > 0,
    (ready) => {
      if (!ready || revealed) return;
      revealed = true;
      if (!untrack(animated)) {
        setReveal(1);
        if (plot && props.animate !== false) void animate(plot, { opacity: [0, 1] }, FADE_REDUCED);
        return;
      }
      const controls = animate(0, 1, {
        duration: DURATION.slow * 1.6,
        ease: EASE_OUT as unknown as [number, number, number, number],
        onUpdate: (v) => setReveal(v),
      });
      return () => controls.stop();
    },
  );

  // A new range (7 → 30 → 90 days) swaps every path at once; fade the plot back in so the swap
  // reads as a transition. Streaming charts add a point at a time and are left alone: only a change
  // of more than a fifth of the points counts as a new range.
  let lastLength = -1;
  createEffect(
    () => data().length,
    (n) => {
      const prev = lastLength;
      lastLength = n;
      if (prev < 0 || !revealed || !plot || !untrack(animated)) return;
      if (Math.abs(n - prev) / Math.max(n, prev, 1) <= 0.2) return;
      const controls = animate(plot, { opacity: [0.3, 1] }, { duration: DURATION.calm, ease: EASE_OUT as unknown as [number, number, number, number] });
      return () => controls.stop();
    },
  );

  // --- formatting ------------------------------------------------------------------------------
  const formatX = (v: unknown) => {
    if (props.formatX) return props.formatX(v);
    if (v instanceof Date) return formatLongDate(v, locale());
    return String(v);
  };
  const formatXShort = (v: unknown) => {
    if (props.formatXShort) return props.formatXShort(v);
    if (props.formatX) return props.formatX(v);
    return v instanceof Date ? formatShortDate(v, locale()) : String(v);
  };
  const formatValue = (v: number, s?: ResolvedSeries, row?: Row) => {
    if (s?.formatValue && row) return s.formatValue(v, row);
    return props.formatValue ? props.formatValue(v) : formatNumber(v, locale());
  };

  const ctx: ChartContextValue = {
    id,
    locale,
    labels,
    data,
    renderData,
    width: size.width,
    height: size.height,
    innerWidth,
    innerHeight,
    margin,
    xKind,
    xDataKey,
    xValue,
    x,
    xs,
    xScale,
    bandwidth,
    yScale,
    axisIds,
    series,
    visibleSeries,
    seriesOf,
    register,
    stacked,
    stackOf,
    hidden,
    toggleHidden,
    registerSlot,
    reveal,
    animated,
    formatX,
    formatXShort,
    formatValue,
    container: containerEl,
  };

  const hover = createHoverStore();

  return (
    <ChartContext value={ctx}>
      <ChartHoverContext value={hover}>
        <ChartSurface
          ctx={ctx}
          hover={hover}
          frame={props}
          ref={(el) => {
            container = el;
            setContainerEl(el);
          }}
          plotRef={(el) => (plot = el)}
          overlays={overlays()}
          footers={footers()}
        >
          {props.children}
        </ChartSurface>
      </ChartHoverContext>
    </ChartContext>
  );
}

/** Describes one row for screen readers: "Mar 3, 2026: Equity 12,300, Drawdown -2.1". */
export function describeRow(ctx: ChartContextValue, index: number): string {
  const row = ctx.data()[index];
  if (!row) return "";
  const parts = ctx
    .visibleSeries()
    .filter((s) => s.tooltip !== false)
    .map((s) => {
      const v = num(row[s.dataKey]);
      return `${s.label} ${isFiniteNumber(v) ? ctx.formatValue(v, s, row) : ctx.labels().noValue}`;
    });
  return `${ctx.formatX(ctx.xValue(row))}: ${parts.join(", ")}`;
}

function ChartSurface(props: {
  ctx: ChartContextValue;
  hover: ChartHoverStore;
  frame: ChartFrameProps;
  ref: (el: HTMLDivElement) => void;
  plotRef: (el: HTMLDivElement) => void;
  overlays: (() => JSX.Element)[];
  footers: (() => JSX.Element)[];
  children?: JSX.Element;
}) {
  const ctx = props.ctx;
  const hover = props.hover;
  const [announcement, setAnnouncement] = createSignal("");

  createEffect(
    () => (hover.source() === "keyboard" ? hover.index() : null),
    (i) => {
      if (i != null) setAnnouncement(describeRow(ctx, i));
    },
  );

  let plotDiv: HTMLDivElement | undefined;
  function onPointerMove(e: PointerEvent) {
    if (!plotDiv) return;
    const r = plotDiv.getBoundingClientRect();
    const m = ctx.margin();
    const px = e.clientX - r.left - m.left;
    const py = e.clientY - r.top - m.top;
    hover.setPointer({ x: px, y: py });
    const xs = ctx.xs();
    if (!xs.length) return;
    if (ctx.xKind === "linear") {
      // Scatter: nearest point in two dimensions, across every point series.
      const rows = ctx.data();
      let best = -1;
      let bestD = Number.POSITIVE_INFINITY;
      for (const s of ctx.visibleSeries()) {
        const y = ctx.yScale(s.yAxisId);
        rows.forEach((row, i) => {
          const v = num(row[s.dataKey]);
          if (!isFiniteNumber(v)) return;
          const d = (xs[i] - px) ** 2 + (y(v) - py) ** 2;
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
      }
      hover.setIndex(best >= 0 && bestD < 40 ** 2 ? best : null, "pointer");
      return;
    }
    hover.setIndex(nearestIndex(xs, px), "pointer");
  }
  function onPointerLeave() {
    hover.setPointer(null);
    hover.setIndex(null);
  }
  function onKeyDown(e: KeyboardEvent) {
    const n = ctx.data().length;
    if (!n) return;
    const cur = hover.index();
    let next: number | null = cur;
    const page = Math.max(1, Math.round(n / 10));
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = cur == null ? 0 : Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = cur == null ? n - 1 : Math.max(0, cur - 1);
    else if (e.key === "PageUp") next = Math.min(n - 1, (cur ?? 0) + page);
    else if (e.key === "PageDown") next = Math.max(0, (cur ?? n - 1) - page);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    hover.setIndex(next, "keyboard");
  }

  return (
    <div ref={props.ref} data-slot="chart" class={cn("flex w-full min-w-0 flex-col gap-3", props.frame.class)} style={props.frame.style}>
      <div
        ref={(el) => {
          plotDiv = el;
          props.plotRef(el);
        }}
        data-slot="chart-plot"
        role="group"
        aria-roledescription="chart"
        aria-label={props.frame["aria-label"] ?? props.ctx.labels().chart}
        aria-description={props.frame["aria-description"]}
        tabindex={0}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={onPointerLeave}
        onKeyDown={onKeyDown}
        onBlur={() => hover.index() != null && hover.source() === "keyboard" && hover.setIndex(null)}
        class="relative w-full touch-pan-y rounded-inner outline-none select-none focus-key:focus-border"
        style={props.frame.height != null ? { height: `${props.frame.height}px` } : { "aspect-ratio": props.frame.aspectRatio ?? "2 / 1" }}
      >
        <Show when={ctx.innerWidth() > 0 && ctx.innerHeight() > 0}>
          <svg width={ctx.width()} height={ctx.height()} class="absolute inset-0 block overflow-visible" aria-hidden="true">
            <defs>
              <clipPath id={`${ctx.id}-reveal`}>
                <rect x={-ctx.margin().left} y={-ctx.margin().top} width={ctx.margin().left + ctx.innerWidth() * ctx.reveal() + 2} height={ctx.height()} />
              </clipPath>
              <clipPath id={`${ctx.id}-plot`}>
                <rect x={0} y={0} width={ctx.innerWidth()} height={ctx.innerHeight()} />
              </clipPath>
            </defs>
            <g transform={`translate(${ctx.margin().left},${ctx.margin().top})`}>{props.children}</g>
          </svg>
          <div class="pointer-events-none absolute inset-0">
            <For each={props.overlays}>{(render) => render()}</For>
          </div>
        </Show>
        <span role="status" aria-live="polite" aria-atomic="true" class="sr-only">
          {announcement()}
        </span>
      </div>
      <For each={props.footers}>{(render) => render()}</For>
    </div>
  );
}
