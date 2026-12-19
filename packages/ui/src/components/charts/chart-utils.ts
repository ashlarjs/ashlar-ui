/**
 * Pure helpers shared by every chart: value domains, decimation, formatters and colours.
 * No DOM and no reactivity, so they are safe to call anywhere.
 */

export type Row = Record<string, unknown>;

export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export type YDomain = [number, number];

/** A fixed `[min, max]`, or a function from the automatic domain to the one to use. */
export type YDomainOverride = YDomain | ((auto: YDomain) => YDomain);

/** The chart palette, in order. Each colour holds 3:1 on the page in both themes. */
export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
] as const;

/** Colour roles charts use for chrome and meaning. */
export const chartVars = {
  grid: "var(--border)",
  label: "var(--muted-foreground)",
  foreground: "var(--foreground)",
  crosshair: "var(--border-strong)",
  surface: "var(--background)",
  positive: "var(--success)",
  negative: "var(--destructive)",
  neutral: "var(--muted-foreground)",
} as const;

/** The `i`th palette colour, wrapping after eight. */
export function chartColor(i: number): string {
  return CHART_COLORS[((i % CHART_COLORS.length) + CHART_COLORS.length) % CHART_COLORS.length];
}

export function num(v: unknown): number {
  if (typeof v === "number") return v;
  if (v == null || v === "") return Number.NaN;
  return Number(v);
}

export function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

export function toDate(v: unknown): Date {
  return v instanceof Date ? v : new Date(v as string | number);
}

export function applyYDomainOverride(auto: YDomain, override: YDomainOverride | undefined): YDomain {
  if (!override) return auto;
  return typeof override === "function" ? override(auto) : override;
}

/** Min and max over every numeric `keys` value (arrays count each number). `[0, 100]` when none are numeric. */
export function numericExtent(data: readonly Row[], keys: readonly string[]): YDomain | null {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  const include = (v: unknown) => {
    if (isFiniteNumber(v)) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
  };
  for (const d of data) {
    for (const key of keys) {
      const v = d[key];
      if (Array.isArray(v)) v.forEach(include);
      else include(v);
    }
  }
  return min === Number.POSITIVE_INFINITY ? null : [min, max];
}

/**
 * How the value axis treats zero:
 * - `zero`: starts at zero while every value is positive, pads both ends once any is negative (lines, areas).
 * - `include-zero`: always spans zero, with no padding at the zero end (bars).
 * - `floating`: pads the data's own range, ignoring zero (prices, candles).
 */
export type DomainMode = "zero" | "include-zero" | "floating";

export function resolveDomain(extent: YDomain | null, mode: DomainMode): YDomain {
  if (!extent) return [0, 100];
  const [min, max] = extent;
  if (mode === "floating") {
    const pad = (max - min) * 0.05 || Math.abs(max) * 0.05 || 1;
    return [min - pad, max + pad];
  }
  if (mode === "include-zero") {
    const lo = Math.min(0, min);
    const hi = Math.max(0, max);
    if (lo === 0 && hi === 0) return [0, 1];
    return [lo < 0 ? lo * 1.1 : 0, hi > 0 ? hi * 1.1 : 0];
  }
  if (min >= 0) return [0, max <= 0 ? 100 : max * 1.1];
  const pad = (max - min) * 0.05 || 1;
  return [min - pad, max + pad];
}

/**
 * Largest-Triangle-Three-Buckets downsampling for time-series paths. Keeps the first and last
 * points and the visually significant point in each bucket, so a 10k-point series draws as ~1.5
 * points per pixel without losing its peaks.
 */
export function decimateTimeSeries<T extends Row>(data: readonly T[], maxPoints: number, valueKeys: readonly string[] = []): T[] {
  const len = data.length;
  if (maxPoints >= len || maxPoints < 3) return data as T[];

  const getY = (point: T, index: number): number => {
    let sum = 0;
    let count = 0;
    for (const key of valueKeys) {
      const v = point[key];
      if (isFiniteNumber(v)) {
        sum += v;
        count++;
      }
    }
    return count > 0 ? sum / count : index;
  };

  const sampled: T[] = [data[0]];
  const bucketSize = (len - 2) / (maxPoints - 2);
  let previous = 0;

  for (let i = 0; i < maxPoints - 2; i++) {
    const start = Math.floor((i + 1) * bucketSize) + 1;
    const end = Math.min(Math.floor((i + 2) * bucketSize) + 1, len - 1);
    const nextStart = Math.floor((i + 2) * bucketSize) + 1;
    const nextEnd = Math.min(Math.floor((i + 3) * bucketSize) + 1, len);
    const nextCount = Math.max(0, nextEnd - nextStart);

    let avgX = len - 1;
    let avgY = getY(data[len - 1], len - 1);
    if (nextCount > 0) {
      avgX = 0;
      avgY = 0;
      for (let j = nextStart; j < nextEnd; j++) {
        avgX += j;
        avgY += getY(data[j], j);
      }
      avgX /= nextCount;
      avgY /= nextCount;
    }

    const ay = getY(data[previous], previous);
    let maxArea = -1;
    let maxIndex = start;
    for (let j = start; j < end; j++) {
      const area = Math.abs((previous - avgX) * (getY(data[j], j) - ay) - (previous - j) * (avgY - ay)) * 0.5;
      if (area > maxArea) {
        maxArea = area;
        maxIndex = j;
      }
    }
    sampled.push(data[maxIndex]);
    previous = maxIndex;
  }

  sampled.push(data[len - 1]);
  return sampled;
}

/** About 1.5 points per pixel: crisp curves without over-drawing. */
export function maxRenderPointsForWidth(innerWidth: number): number {
  return Math.max(64, Math.ceil(innerWidth * 1.5));
}

/** Index of the value in a sorted ascending array nearest to `x`. */
export function nearestIndex(sorted: readonly number[], x: number): number {
  const n = sorted.length;
  if (n === 0) return -1;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && Math.abs(sorted[lo - 1] - x) <= Math.abs(sorted[lo] - x)) return lo - 1;
  return lo;
}

const formatters = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
function cached<T extends Intl.NumberFormat | Intl.DateTimeFormat>(key: string, make: () => T): T {
  let f = formatters.get(key) as T | undefined;
  if (!f) formatters.set(key, (f = make()));
  return f;
}
const numberFormat = (locale: string, kind: string, o: Intl.NumberFormatOptions) => cached(`n:${kind}:${locale}`, () => new Intl.NumberFormat(locale, o));
const dateFormat = (locale: string, kind: string, o: Intl.DateTimeFormatOptions) => cached(`d:${kind}:${locale}`, () => new Intl.DateTimeFormat(locale, o));

/** 1.2K, 3.4M: for axis ticks. Pass the chart's `locale()` (en-US by default). */
export function formatCompact(v: number, locale = "en-US"): string {
  return Math.abs(v) >= 10_000
    ? numberFormat(locale, "compact", { notation: "compact", maximumFractionDigits: 1 }).format(v)
    : formatNumber(v, locale);
}

/** 12,345.67: for tooltips. */
export function formatNumber(v: number, locale = "en-US"): string {
  return numberFormat(locale, "plain", { maximumFractionDigits: 2 }).format(v);
}

export function formatShortDate(d: Date, locale = "en-US"): string {
  return dateFormat(locale, "short", { month: "short", day: "numeric" }).format(d);
}

export function formatLongDate(d: Date, locale = "en-US"): string {
  return dateFormat(locale, "long", { month: "short", day: "numeric", year: "numeric" }).format(d);
}

/** Any date format, cached per locale and options. */
export function formatDate(d: Date, locale: string, o: Intl.DateTimeFormatOptions): string {
  return dateFormat(locale, JSON.stringify(o), o).format(d);
}

/** Shallow equality for margins and other small records. */
export function sameRecord(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  return ka.every((k) => a[k] === b[k]);
}
