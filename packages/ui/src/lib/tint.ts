import type { JSX } from "@solidjs/web";

/**
 * Colour for a scheduled item (calendar event, Gantt bar): a tinted background on the card surface
 * and `--event` for its edge, dot or progress fill. `color` is 1–8 for the chart palette or any CSS
 * colour; default 1.
 */
export function tintStyle(color: number | string | undefined): JSX.CSSProperties {
  const c = typeof color === "string" ? color : `var(--chart-${Math.min(8, Math.max(1, color ?? 1))})`;
  return { "--event": c, "background-color": `color-mix(in oklab, ${c} 16%, var(--card))` } as JSX.CSSProperties;
}
