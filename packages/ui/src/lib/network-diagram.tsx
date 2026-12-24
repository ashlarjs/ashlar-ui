import { createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type DiagramNode = {
  id: string;
  label: string;
  detail?: string;
  level?: number;
  lane?: number;
  status?: string;
  active?: boolean;
  warning?: boolean;
  value?: number;
};
export type DiagramEdge = {
  from: string;
  to: string;
  label?: string;
  weight?: number;
  active?: boolean;
  muted?: boolean;
  warning?: boolean;
  track?: number;
};
export type NetworkProps = {
  title: string;
  nodes: readonly DiagramNode[];
  edges: readonly DiagramEdge[];
  layout?: "radial" | "vertical" | "columns" | "rail";
  onSelect?: (node: DiagramNode) => void;
  renderDetail?: (node: DiagramNode) => JSX.Element;
};

// Allocate columns from incoming edges. Back edges are drawn without re-ranking cycles.
export function layoutNetwork(
  nodes: readonly DiagramNode[],
  edges: readonly DiagramEdge[],
  layout: NetworkProps["layout"],
) {
  const vertical = layout === "vertical",
    radial = layout === "radial";
  const counts = new Map<number, number>(),
    levels = new Map<string, number>();
  const incoming = new Map<string, string[]>();
  for (const edge of edges) {
    const list = incoming.get(edge.to) ?? [];
    list.push(edge.from);
    incoming.set(edge.to, list);
  }
  const ranked = nodes.map((node) => {
    const level = Math.max(
      0,
      node.level ??
        Math.max(0, ...(incoming.get(node.id) ?? []).map((id) => (levels.get(id) ?? -1) + 1)),
    );
    levels.set(node.id, level);
    const lane = node.lane ?? counts.get(level) ?? 0;
    counts.set(level, Math.max(counts.get(level) ?? 0, lane + 1));
    return { node, level, lane };
  });
  const radius = Math.max(146, (nodes.length - 1) * 28);
  const groupSize = Math.max(1, ...counts.values());
  const points = ranked.map(({ node, level, lane }, index) => {
    const angle = (2 * Math.PI * (index - 1)) / Math.max(1, nodes.length - 1);
    const offset = lane + (layout === "rail" ? 0 : (groupSize - counts.get(level)!) / 2);
    const x = radial
      ? radius + (index ? radius * Math.cos(angle) : 0)
      : (vertical ? offset : level) * 184;
    const y = radial
      ? radius + (index ? radius * Math.sin(angle) : 0)
      : (vertical ? level : offset) * 114;
    return { node, x: x + 84, y: y + 58 };
  });
  const index = new Map(points.map((p) => [p.node.id, p]));
  const links = edges.flatMap((edge) => {
    const a = index.get(edge.from),
      b = index.get(edge.to);
    if (!a || !b) return [];
    const mid = (a.x + b.x) / 2,
      center = (a.y + b.y) / 2;
    const reverse = !radial && !vertical && a.x >= b.x;
    const path =
      a === b
        ? "M" + a.x + " " + a.y + " c-105 -69 105 -69 0 0"
        : "M" +
          a.x +
          " " +
          a.y +
          (radial
            ? " L" + b.x + " " + b.y
            : reverse
              ? " C" + a.x + " " + (a.y - 68) + " " + b.x + " " + (b.y - 68) + " " + b.x + " " + b.y
              : vertical
                ? " C" + a.x + " " + center + " " + b.x + " " + center + " " + b.x + " " + b.y
                : " C" + mid + " " + a.y + " " + mid + " " + b.y + " " + b.x + " " + b.y);
    return [{ edge, path, mid, center: reverse ? center - 47 : center }];
  });
  return {
    points,
    links,
    width: Math.max(0, ...points.map((p) => p.x + 84)),
    height: Math.max(0, ...points.map((p) => p.y + 58)),
  };
}

export function NetworkDiagram(props: NetworkProps) {
  const graph = createMemo(() => layoutNetwork(props.nodes, props.edges, props.layout));
  const [id, select] = createSignal<string>();
  const [preview, point] = createSignal<string>();
  const target = () => preview() ?? id();
  const adjacent = createMemo(() => {
    const key = target();
    const near = new Set([key]);
    for (const edge of props.edges) {
      if (edge.from === key) near.add(edge.to);
      if (edge.to === key) near.add(edge.from);
    }
    return near;
  });
  const active = () => props.nodes.find((n) => n.id === id());
  const max = () => Math.max(1, ...props.edges.map((e) => e.weight ?? 0));
  return (
    <section
      data-visualization="network"
      data-slot="network-diagram"
      aria-label={props.title}
      class="grid min-w-0 gap-3 rounded-xl border border-border/70 bg-card px-3 py-3 text-ui-sm shadow-sm"
    >
      <strong class="text-ui font-medium">{props.title}</strong>
      <div class="min-w-0 overflow-auto rounded-lg bg-muted/30">
        <div
          dir="ltr"
          data-plot-body=""
          class="relative mx-auto"
          style={{ width: graph().width + "px", height: graph().height + "px" }}
        >
          <svg aria-hidden="true" class="absolute inset-0 size-full">
            <For each={graph().links}>
              {(link) => {
                const e = link.edge;
                const tone = () =>
                  e.warning
                    ? "var(--destructive)"
                    : e.track != null
                      ? "var(--chart-" + (1 + (e.track % 5)) + ")"
                      : e.active
                        ? "var(--primary)"
                        : "var(--muted-foreground)";
                return (
                  <g
                    class="motion-safe:transition-opacity motion-safe:duration-150"
                    opacity={target() && target() !== e.from && target() !== e.to ? 0.18 : 1}
                  >
                    <path
                      fill="none"
                      d={link.path}
                      stroke={tone()}
                      stroke-opacity={
                        e.active || e.warning || target() === e.from || target() === e.to ? 1 : 0.55
                      }
                      stroke-width={
                        e.weight == null ? 1.5 : 1 + (12 * Math.max(0, e.weight)) / max()
                      }
                      stroke-dasharray={e.muted ? "4 4" : undefined}
                    />
                    <Show when={e.active}>
                      <circle r="3.5" class="motion-reduce:hidden" fill={tone()}>
                        <animateMotion dur="2s" repeatCount="indefinite" path={link.path} />
                      </circle>
                    </Show>
                    <Show when={e.label}>
                      <text
                        x={link.mid}
                        y={link.center - 4}
                        fill="currentColor"
                        stroke="var(--background)"
                        stroke-width="3"
                        paint-order="stroke"
                        text-anchor="middle"
                      >
                        {e.label}
                      </text>
                    </Show>
                  </g>
                );
              }}
            </For>
          </svg>
          <For each={graph().points}>
            {(p) => (
              <button
                type="button"
                dir="auto"
                aria-pressed={id() === p.node.id ? "true" : "false"}
                data-warning={!!p.node.warning}
                data-active={!!p.node.active}
                style={{
                  left: p.x + "px",
                  top: p.y + "px",
                  opacity: target() && !adjacent().has(p.node.id) ? 0.52 : 1,
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") point(p.node.id);
                }}
                onPointerLeave={() => point(undefined)}
                onFocus={() => point(p.node.id)}
                onBlur={() => point(undefined)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    select(undefined);
                    point(undefined);
                  }
                }}
                onClick={() => {
                  select(p.node.id);
                  props.onSelect?.(p.node);
                }}
                class="absolute grid w-32 -translate-x-1/2 -translate-y-1/2 gap-0.5 rounded-lg border border-border/70 bg-card px-3 py-2 text-start shadow-sm outline-none transition-[opacity,background-color,border-color] duration-150 hover:bg-accent focus-key:underline aria-pressed:bg-chart-3/10 aria-pressed:border-chart-3/50 data-[warning=true]:bg-destructive-subtle data-[warning=true]:text-destructive-text motion-reduce:transition-none"
              >
                <span class="truncate font-medium" title={p.node.label}>
                  {p.node.active ? "● " : p.node.warning ? "! " : ""}
                  {p.node.label}
                </span>
                <Show when={p.node.status}>
                  <span class="truncate opacity-80">{p.node.status}</span>
                </Show>
              </button>
            )}
          </For>
        </div>
      </div>
      <Show when={active()}>
        {(n) => (
          <div class="grid gap-1 rounded-lg bg-muted/50 p-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-100 [overflow-wrap:anywhere]">
            <strong>{n().label}</strong>
            <span>
              {n().status} {n().detail}
            </span>
            <For each={props.edges.filter((e) => e.from === id() || e.to === id())}>
              {(e) => (
                <span>
                  {props.nodes.find((v) => v.id === e.from)?.label} →{" "}
                  {props.nodes.find((v) => v.id === e.to)?.label} {e.label}
                </span>
              )}
            </For>
            {props.renderDetail?.(n())}
          </div>
        )}
      </Show>
    </section>
  );
}
