import { createMemo, createSignal, For, Show } from "solid-js";
import { geoGraticule, geoMercator, geoPath, type GeoProjection } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { cn } from "../../lib/utils";
import { chartVars, formatNumber } from "./chart";
import {
  createItemHover,
  createReveal,
  ItemChartFrame,
  ItemTooltip,
} from "./frame";
import { Legend } from "./legend";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface ChoroplethFeatureProperties {
  name?: string;
  id?: string | number;
  [key: string]: unknown;
}

export type ChoroplethFeature = Feature<Geometry, ChoroplethFeatureProperties>;

/** Regions as a GeoJSON FeatureCollection. */
export type ChoroplethData = FeatureCollection<Geometry, ChoroplethFeatureProperties>;

export interface ChoroplethMarker {
  /** `[longitude, latitude]` */
  coordinates: [number, number];
  /** Shown in the tooltip and read out by the keyboard. */
  label: string;
  /** Default `var(--foreground)`. */
  color?: string;
}

export interface ChoroplethChartProps {
  /** Regions as a GeoJSON FeatureCollection. */
  data: ChoroplethData;
  /** Value of a region. Default: `properties[valueKey]`. Regions without one draw empty. */
  value?: (feature: ChoroplethFeature) => number | undefined;
  /** Property holding the value. Default `"value"`. */
  valueKey?: string;
  /** Property holding the name. Default `"name"`. */
  nameKey?: string;
  /** One colour by size, or gains and losses apart. Default `"sequential"`. */
  scale?: "sequential" | "diverging";
  /** Sequential colour. Default `var(--chart-1)`. */
  color?: string;
  positiveColor?: string;
  negativeColor?: string;
  /** Shades per side. Default 5. */
  levels?: number;
  /** A d3-geo projection; it is fitted to the chart. Default: Mercator. */
  projection?: () => GeoProjection;
  /** Latitude and longitude lines. Default true. */
  graticule?: boolean;
  /** Points drawn over the regions, e.g. exchanges. */
  markers?: ChoroplethMarker[];
  /** Zoom buttons, wheel zoom and drag to pan. Default false. */
  zoom?: boolean;
  /** Largest zoom. Default 6. */
  maxZoom?: number;
  showLegend?: boolean;
  formatValue?: (value: number) => string;
  "aria-label"?: string;
  "aria-description"?: string;
  /** Default `"16 / 9"`. */
  aspectRatio?: string;
  height?: number;
  class?: string;
}

/**
 * Regions shaded by a value. Arrow keys move through the regions with values in alphabetical
 * order, then the markers.
 *
 * shortcut: zoom is a flat pan and scale; there is no click-to-fly or tilted camera. Add them when
 * a design needs to focus single regions.
 */
export function ChoroplethChart(props: ChoroplethChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const [ready, setReady] = createSignal(false, { ownedWrite: true });
  const reveal = createReveal(ready, () => true);
  const [view, setView] = createSignal({ k: 1, x: 0, y: 0 });

  const nameOf = (f: ChoroplethFeature, i: number) =>
    String(
      f.properties?.[props.nameKey ?? "name"] ??
        f.properties?.name ??
        f.id ??
        `Region ${i + 1}`,
    );
  const valueOf = (f: ChoroplethFeature) => {
    if (props.value) return props.value(f);
    const v = f.properties?.[props.valueKey ?? "value"];
    return typeof v === "number" && Number.isFinite(v) ? v : undefined;
  };
  const features = createMemo(() =>
    props.data.features.map((f, i) => ({
      feature: f,
      name: nameOf(f, i),
      value: valueOf(f),
    })),
  );
  /** Keyboard order: regions with values, by name, then markers. */
  const order = createMemo(() => {
    const regions = features()
      .map((f, i) => ({ ...f, i }))
      .filter((f) => f.value != null)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((f) => ({ kind: "region" as const, i: f.i }));
    const markers = (props.markers ?? []).map((_, i) => ({
      kind: "marker" as const,
      i,
    }));
    return [...regions, ...markers];
  });
  const activeItem = () => {
    const a = hover.active();
    return a == null ? null : (order()[a] ?? null);
  };

  const extent = createMemo(() => {
    let min = 0;
    let max = 0;
    let maxAbs = 0;
    for (const f of features()) {
      if (f.value == null) continue;
      min = Math.min(min, f.value);
      max = Math.max(max, f.value);
      maxAbs = Math.max(maxAbs, Math.abs(f.value));
    }
    return { min, max, maxAbs };
  });
  const levels = () => props.levels ?? 5;
  const shade = (color: string, level: number) =>
    `color-mix(in oklab, ${color} ${Math.round((level / levels()) * 85 + 15)}%, var(--fill-active))`;
  const fillFor = (v: number | undefined) => {
    if (v == null) return "var(--fill-hover)";
    if (props.scale === "diverging") {
      if (v === 0) return "var(--fill-active)";
      const level = Math.max(
        1,
        Math.ceil((Math.abs(v) / (extent().maxAbs || 1)) * levels()),
      );
      return shade(
        v > 0
          ? (props.positiveColor ?? chartVars.positive)
          : (props.negativeColor ?? chartVars.negative),
        level,
      );
    }
    const level = Math.max(1, Math.ceil((v / (extent().max || 1)) * levels()));
    return shade(props.color ?? "var(--chart-1)", Math.min(levels(), level));
  };
  const fmt = (v: number) =>
    props.formatValue ? props.formatValue(v) : formatNumber(v, locale());
  const describe = (a: number) => {
    const item = order()[a];
    if (!item) return "";
    if (item.kind === "marker") return props.markers?.[item.i]?.label ?? "";
    const f = features()[item.i];
    return `${f.name}: ${f.value == null ? labels().noValue : fmt(f.value)}`;
  };

  const legendItems = () => {
    if (props.showLegend === false) return [];
    if (props.scale === "diverging") {
      // Shading is symmetric around zero; the labels give the actual lowest and highest values.
      const { min, max } = extent();
      return [
        ...(min < 0 ? [{ key: "neg", label: labels().downTo(fmt(min)), color: shade(props.negativeColor ?? chartVars.negative, levels()) }] : []),
        ...(max > 0 ? [{ key: "pos", label: labels().upTo(fmt(max)), color: shade(props.positiveColor ?? chartVars.positive, levels()) }] : []),
        { key: "none", label: labels().noData, color: "var(--fill-hover)" },
      ];
    }
    return [
      {
        key: "low",
        label: labels().less,
        color: shade(props.color ?? "var(--chart-1)", 1),
      },
      {
        key: "high",
        label: labels().moreTo(fmt(extent().max)),
        color: shade(props.color ?? "var(--chart-1)", levels()),
      },
      { key: "none", label: labels().noData, color: "var(--fill-hover)" },
    ];
  };

  const clampView = (k: number, x: number, y: number, w: number, h: number) => {
    const kk = Math.max(1, Math.min(props.maxZoom ?? 6, k));
    return {
      k: kk,
      x: Math.min(0, Math.max(w - w * kk, x)),
      y: Math.min(0, Math.max(h - h * kk, y)),
    };
  };

  return (
    <ItemChartFrame
      hover={hover}
      count={order().length}
      describe={describe}
      aria-label={props["aria-label"] ?? labels().map}
      aria-description={props["aria-description"]}
      aspectRatio={props.aspectRatio ?? "16 / 9"}
      height={props.height}
      class={props.class}
      footer={
        <Show when={legendItems().length}>
          <Legend items={legendItems()} />
        </Show>
      }
    >
      {(size) => {
        setReady(true);
        const projected = createMemo(() => {
          const projection = (props.projection ?? geoMercator)();
          projection.fitExtent(
            [
              [4, 4],
              [size.width() - 4, size.height() - 4],
            ],
            props.data,
          );
          const path = geoPath(projection);
          return {
            projection,
            paths: props.data.features.map((f) => path(f) ?? ""),
            centroids: props.data.features.map((f) => path.centroid(f)),
            graticule: path(geoGraticule().step([20, 20])()) ?? "",
          };
        });
        const markerPoints = createMemo(() =>
          (props.markers ?? []).map((m) =>
            projected().projection(m.coordinates),
          ),
        );
        const toScreen = (p: [number, number]) =>
          [p[0] * view().k + view().x, p[1] * view().k + view().y] as const;

        let drag: { px: number; py: number; x: number; y: number } | null =
          null;
        const zoomAt = (
          factor: number,
          cx = size.width() / 2,
          cy = size.height() / 2,
        ) => {
          const v = view();
          const k = Math.max(1, Math.min(props.maxZoom ?? 6, v.k * factor));
          setView(
            clampView(
              k,
              cx - ((cx - v.x) / v.k) * k,
              cy - ((cy - v.y) / v.k) * k,
              size.width(),
              size.height(),
            ),
          );
        };
        const onWheel = (e: WheelEvent) => {
          if (!props.zoom) return;
          e.preventDefault();
          const r = (e.currentTarget as SVGElement).getBoundingClientRect();
          zoomAt(
            Math.exp(-e.deltaY * 0.002),
            e.clientX - r.left,
            e.clientY - r.top,
          );
        };
        const onPointerDown = (e: PointerEvent) => {
          if (!props.zoom || view().k === 1) return;
          drag = { px: e.clientX, py: e.clientY, x: view().x, y: view().y };
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
        };
        const onPointerMove = (e: PointerEvent) => {
          if (!drag) return;
          setView(
            clampView(
              view().k,
              drag.x + e.clientX - drag.px,
              drag.y + e.clientY - drag.py,
              size.width(),
              size.height(),
            ),
          );
        };
        const tip = createMemo(() => {
          const item = activeItem();
          if (!item) return null;
          if (item.kind === "marker") {
            const p = markerPoints()[item.i];
            const m = props.markers?.[item.i];
            return p && m
              ? {
                  at: toScreen(p),
                  title: m.label,
                  value: null as string | null,
                }
              : null;
          }
          const f = features()[item.i];
          const c = projected().centroids[item.i];
          if (!f || !c || Number.isNaN(c[0])) return null;
          return {
            at: toScreen(c),
            title: f.name,
            value: f.value == null ? labels().noData : fmt(f.value),
          };
        });

        return (
          <>
            <svg
              width={size.width()}
              height={size.height()}
              class={cn(
                "block",
                props.zoom &&
                  view().k > 1 &&
                  "cursor-grab active:cursor-grabbing",
              )}
              aria-hidden="true"
              onWheel={onWheel}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => (drag = null)}
              style={{ opacity: reveal() }}
            >
              <g
                transform={`translate(${view().x},${view().y}) scale(${view().k})`}
              >
                <Show when={props.graticule !== false}>
                  <path
                    d={projected().graticule}
                    fill="none"
                    stroke={chartVars.grid}
                    stroke-width={0.5 / view().k}
                    stroke-dasharray={`${2 / view().k} ${3 / view().k}`}
                  />
                </Show>
                <For each={features()}>
                  {(f, i) => {
                    const item = () =>
                      order().findIndex(
                        (o) => o.kind === "region" && o.i === i(),
                      );
                    const isActive = () =>
                      activeItem()?.kind === "region" &&
                      activeItem()?.i === i();
                    const faded = () => hover.active() != null && !isActive();
                    return (
                      <path
                        d={projected().paths[i()]}
                        fill={fillFor(f.value)}
                        stroke={
                          isActive() ? "var(--foreground)" : "var(--background)"
                        }
                        stroke-width={(isActive() ? 1.5 : 0.6) / view().k}
                        opacity={faded() ? 0.55 : 1}
                        class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
                        onPointerEnter={() =>
                          item() >= 0 && hover.setActive(item())
                        }
                        onPointerLeave={() => hover.setActive(null)}
                      />
                    );
                  }}
                </For>
                <For each={markerPoints()}>
                  {(p, i) => (
                    <Show when={p}>
                      {(pt) => {
                        const item = () =>
                          order().findIndex(
                            (o) => o.kind === "marker" && o.i === i(),
                          );
                        const isActive = () =>
                          activeItem()?.kind === "marker" &&
                          activeItem()?.i === i();
                        return (
                          <circle
                            cx={pt()[0]}
                            cy={pt()[1]}
                            r={(isActive() ? 6 : 4) / view().k}
                            fill={
                              props.markers?.[i()]?.color ?? "var(--foreground)"
                            }
                            stroke="var(--background)"
                            stroke-width={1.5 / view().k}
                            onPointerEnter={() => hover.setActive(item())}
                            onPointerLeave={() => hover.setActive(null)}
                          />
                        );
                      }}
                    </Show>
                  )}
                </For>
              </g>
            </svg>
            <Show when={tip()}>
              {(t) => (
                <ItemTooltip x={t().at[0]} y={t().at[1]} width={size.width()}>
                  <div class="font-medium">{t().title}</div>
                  <Show when={t().value}>
                    <div class="text-muted-foreground tabular-nums">
                      {t().value}
                    </div>
                  </Show>
                </ItemTooltip>
              )}
            </Show>
            <Show when={props.zoom}>
              <div class="absolute right-2 bottom-2 flex flex-col overflow-hidden frame-md border border-border bg-popover text-popover-foreground shadow-surface">
                <ZoomButton
                  label={labels().zoomIn}
                  onClick={() => zoomAt(1.5)}
                  disabled={view().k >= (props.maxZoom ?? 6)}
                >
                  +
                </ZoomButton>
                <ZoomButton
                  label={labels().zoomOut}
                  onClick={() => zoomAt(1 / 1.5)}
                  disabled={view().k <= 1}
                >
                  −
                </ZoomButton>
                <ZoomButton
                  label={labels().resetZoom}
                  onClick={() => setView({ k: 1, x: 0, y: 0 })}
                  disabled={view().k <= 1}
                >
                  ⟲
                </ZoomButton>
              </div>
            </Show>
          </>
        );
      }}
    </ItemChartFrame>
  );
}

function ZoomButton(props: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={props.label}
      title={props.label}
      disabled={props.disabled}
      onClick={props.onClick}
      class="grid size-7 place-items-center text-ui-sm text-muted-foreground transition-colors duration-quick ease-ash hover:bg-fill-hover hover:text-foreground focus-key:focus-border disabled:opacity-40 motion-reduce:transition-none"
    >
      <span aria-hidden="true">{props.children}</span>
    </button>
  );
}
