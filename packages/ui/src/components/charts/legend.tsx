import { For, Show } from "solid-js";
import { cn } from "../../lib/utils";
import { useChart, useChartHover } from "./chart";

export interface LegendItem {
  key: string;
  label: string;
  color: string;
  /** Optional figure after the label, e.g. a share or total. */
  value?: string;
  /** Drawn dimmed and struck through. */
  inactive?: boolean;
}

export interface LegendProps {
  items: LegendItem[];
  /** Makes items buttons that call this. */
  onToggle?: (key: string) => void;
  onFocusItem?: (key: string | null) => void;
  /** Default `"start"`. */
  align?: "start" | "center" | "end";
  class?: string;
}

/** A row of colour keys. Charts without series registration (pie, funnel) pass their own items. */
export function Legend(props: LegendProps) {
  return (
    <ul
      data-slot="chart-legend"
      class={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-ui-sm",
        props.align === "center" && "justify-center",
        props.align === "end" && "justify-end",
        props.class,
      )}
    >
      <For each={props.items} keyed={(i) => i.key}>
        {(item) => {
          const body = () => (
            <>
              <span
                class="size-2 shrink-0 rounded-full transition-opacity duration-quick"
                style={{ "background-color": item().color, opacity: item().inactive ? 0.35 : 1 }}
              />
              <span class={cn("truncate text-muted-foreground", item().inactive && "line-through opacity-60")}>{item().label}</span>
              <Show when={item().value}>
                <span class="font-medium text-foreground tabular-nums">{item().value}</span>
              </Show>
            </>
          );
          return (
            <li class="min-w-0">
              <Show
                when={props.onToggle}
                fallback={
                  <span
                    class="flex items-center gap-1.5"
                    onPointerEnter={() => props.onFocusItem?.(item().key)}
                    onPointerLeave={() => props.onFocusItem?.(null)}
                  >
                    {body()}
                  </span>
                }
              >
                <button
                  type="button"
                  aria-pressed={item().inactive ? "false" : "true"}
                  class="-mx-1 flex items-center gap-1.5 rounded-control-sm px-1 py-0.5 outline-none hover:bg-fill-hover focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => props.onToggle?.(item().key)}
                  onPointerEnter={() => props.onFocusItem?.(item().key)}
                  onPointerLeave={() => props.onFocusItem?.(null)}
                  onFocus={() => props.onFocusItem?.(item().key)}
                  onBlur={() => props.onFocusItem?.(null)}
                >
                  {body()}
                </button>
              </Show>
            </li>
          );
        }}
      </For>
    </ul>
  );
}

export interface ChartLegendProps {
  /** Let people hide series by clicking them. Default true. */
  toggle?: boolean;
  align?: "start" | "center" | "end";
  class?: string;
}

/** Lists the chart's series below the plot. Pointing at one dims the rest; clicking hides it. */
export function ChartLegend(props: ChartLegendProps) {
  const chart = useChart();
  const hover = useChartHover();
  const items = () =>
    chart
      .series()
      .filter((s) => s.tooltip !== false)
      .map((s) => ({ key: s.dataKey, label: s.label, color: s.color, inactive: chart.hidden().has(s.dataKey) }));
  chart.registerSlot("footer", () => (
    <Legend
      items={items()}
      align={props.align}
      class={props.class}
      onToggle={props.toggle === false ? undefined : chart.toggleHidden}
      onFocusItem={hover.setFocusSeries}
    />
  ));
  return null;
}
