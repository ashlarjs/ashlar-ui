import { createMemo, For, Show } from "solid-js";
import { arc as d3arc } from "d3-shape";
import { cn } from "../../lib/utils";
import { chartVars, createParentSize, formatNumber } from "./chart";
import { createReveal } from "./frame";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface GaugeBand {
  /** Upper end of the band. */
  to: number;
  color: string;
  label?: string;
}

export interface GaugeProps {
  value: number;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Arc colour. Default `chart-1`, or the band the value falls in. */
  color?: string;
  /** Coloured ranges drawn as a thin outer track, e.g. calm, elevated, at limit. */
  bands?: GaugeBand[];
  /** Sweep in degrees, centred at the top. Default 240. */
  sweep?: number;
  /** Track thickness as a share of the radius. Default 0.16. */
  thickness?: number;
  /** Caption under the value. */
  label?: string;
  formatValue?: (value: number) => string;
  animate?: boolean;
  /** Name for assistive technology. */
  "aria-label"?: string;
  class?: string;
}

/** One value on a dial, e.g. margin used or a risk score. Reads as a `meter`. */
export function Gauge(props: GaugeProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  let box: HTMLDivElement | undefined;
  const size = createParentSize(() => box);
  const reveal = createReveal(() => size.width() > 0, () => props.animate);
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const sweep = () => ((props.sweep ?? 240) * Math.PI) / 180;
  const start = () => -sweep() / 2;
  const t = () => Math.max(0, Math.min(1, (props.value - min()) / (max() - min() || 1)));
  const angle = (v: number) => start() + sweep() * Math.max(0, Math.min(1, (v - min()) / (max() - min() || 1)));
  const radius = () => Math.min(size.width() / 2, size.height() / (1 + Math.max(0, Math.cos(sweep() / 2)))) - 6;
  const thick = () => radius() * (props.thickness ?? 0.16);
  const color = createMemo(() => {
    if (props.color) return props.color;
    const band = props.bands?.find((b) => props.value <= b.to);
    return band?.color ?? "var(--chart-1)";
  });
  const arc = (a0: number, a1: number, r0: number, r1: number) =>
    d3arc().cornerRadius((r1 - r0) / 2)({ innerRadius: r0, outerRadius: r1, startAngle: a0, endAngle: a1 }) ?? "";
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  const cy = () => radius() + 6;
  const needle = () => {
    const a = start() + sweep() * t() * reveal();
    const r = radius() - thick() / 2;
    return { x: Math.sin(a) * r, y: -Math.cos(a) * r };
  };

  return (
    <div
      ref={box}
      role="meter"
      aria-valuemin={min()}
      aria-valuemax={max()}
      aria-valuenow={props.value}
      aria-valuetext={`${fmt(props.value)}${props.label ? ` ${props.label}` : ""}`}
      aria-label={props["aria-label"] ?? props.label ?? labels().gauge}
      data-slot="gauge"
      class={cn("relative aspect-[2/1.3] w-full", props.class)}
    >
      <Show when={size.width() > 0}>
        <svg width={size.width()} height={size.height()} class="absolute inset-0 block" aria-hidden="true">
          <g transform={`translate(${size.width() / 2},${cy()})`}>
            <Show when={props.bands?.length}>
              <For each={props.bands}>
                {(b, i) => {
                  const from = () => (i() === 0 ? min() : props.bands![i() - 1].to);
                  return <path d={arc(angle(from()) + 0.01, angle(b.to) - 0.01, radius() + 3, radius() + 6)} fill={b.color} opacity={0.8} />;
                }}
              </For>
            </Show>
            <path d={arc(start(), start() + sweep(), radius() - thick(), radius())} fill="var(--fill-active)" />
            <path d={arc(start(), start() + sweep() * t() * reveal(), radius() - thick(), radius())} fill={color()} />
            <circle cx={needle().x} cy={needle().y} r={thick() / 2 + 2} fill={chartVars.surface} stroke={color()} stroke-width={2} />
          </g>
        </svg>
        <div class="pointer-events-none absolute inset-x-0 flex flex-col items-center" style={{ top: `${cy() - 22}px` }}>
          <span class="text-ui-lg font-semibold tabular-nums">{fmt(min() + (props.value - min()) * reveal())}</span>
          <Show when={props.label}>
            <span class="text-ui-xs text-muted-foreground">{props.label}</span>
          </Show>
        </div>
      </Show>
    </div>
  );
}
