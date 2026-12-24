import { createMemo, For, onSettled, Show } from "solid-js";
import { cn } from "../lib/utils";
import { useFormatLocale } from "./locale-provider";

export interface FlowNode {
  label: string;
  /** A finite nonnegative weight. Omit for a configuration link. */
  value?: number;
  detail?: string;
  tone?: "success" | "danger" | "muted";
  symbol?: "source" | "route" | "model" | "cache" | "check" | "alert" | "clock";
}
export interface FlowDiagramProps {
  label: string;
  inputs: readonly FlowNode[];
  hub: FlowNode;
  outputs: readonly FlowNode[];
  /** Formats values. Follows the locale by default. */
  formatValue?: (amount: number) => string;
  class?: string;
  /** Plays a short shimmer once on load. On by default; reduced motion turns it off. */
  animate?: boolean;
}

const icons = {
  source: "M8 6 2 12l6 6m8-12 6 6-6 6M14 4l-4 16",
  route: "M3 12h5c6 0 3-7 9-7h4l-3-3m3 3-3 3M8 12c6 0 3 7 9 7h4l-3-3m3 3-3 3",
  model: "M6 6h12v12H6zM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3M10 10h4v4h-4z",
  cache: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  check: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6",
  alert: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6m0 3v.1",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
};
const amount = (n: FlowNode) =>
  n.value !== undefined && Number.isFinite(n.value) && n.value >= 0 ? n.value : undefined;
const tint = (n: FlowNode) =>
  n.tone === "danger"
    ? "var(--destructive-text)"
    : n.tone === "success"
      ? "var(--success-text)"
      : n.tone === "muted"
        ? "var(--muted-foreground)"
        : "var(--info-text)";

// Combine dots of similar intensity into four SVG paths per branch. A stable
// layout avoids random hydration differences and keeps DOM size independent of traffic.
function ribbon(
  row: number,
  total: number,
  h: number,
  node: FlowNode,
  maximum: number,
  output: boolean,
) {
  const end = (h * (row + 0.5)) / total;
  const fraction =
    amount(node) === undefined ? (node.tone === "muted" ? 0 : 0.65) : amount(node)! / maximum;
  const lanes =
    fraction > 0 ? Math.max(2, Math.round(Math.min(13, h / total / 6) * Math.sqrt(fraction))) : 1;
  const bands = ["", "", "", ""];
  for (let x = 8; x < 298; x += 7) {
    const u = x / 300;
    const ease = u * u * (3 - 2 * u);
    const center = end + (h / 2 - end) * ease;
    for (let j = 0; j < lanes; j++) {
      const y = center + (j - (lanes - 1) / 2) * 5.3 * (1 - ease * 0.46);
      const seed = (x * 971 + j * 331 + row * 13 + (output ? 301 : 0)) % 127;
      const light = (seed * seed * 53 + j * 19 + x) % 101;
      const layer = !fraction ? 0 : light > 93 ? 3 : light > 78 ? 2 : light > 58 ? 1 : 0;
      bands[layer] += "M" + (output ? 600 - x : x) + " " + y.toFixed(1) + "h3.3v3.1h-3.3z";
    }
  }
  return { bands, end, span: Math.max(8, lanes * 5.3), active: fraction > 0 };
}

export function FlowDiagram(props: FlowDiagramProps) {
  let svg: SVGSVGElement | undefined;
  const locale = useFormatLocale();
  const number = createMemo(() => new Intl.NumberFormat(locale()));
  const height = () => Math.max(192, Math.max(props.inputs.length, props.outputs.length) * 76);
  const peak = createMemo(() =>
    Math.max(1, ...[...props.inputs, ...props.outputs].map((n) => amount(n) ?? 0)),
  );
  const paths = createMemo(() =>
    [props.inputs, props.outputs].flatMap((list, k) =>
      list.map((node, i) => ({
        node,
        right: k === 1,
        ...ribbon(i, list.length, height(), node, peak(), k === 1),
      })),
    ),
  );
  onSettled(() => {
    if (
      props.animate === false ||
      !svg?.animate ||
      typeof matchMedia === "undefined" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const runs = Array.from(svg.querySelectorAll("[data-spark]")).map((el, i) =>
      el.animate([{ opacity: 0.18 }, { opacity: 1, offset: 0.45 }, { opacity: 0.55 }], {
        duration: 1150,
        iterations: 3,
        delay: i * 63,
      }),
    );
    return () => runs.forEach((a) => a.cancel());
  });
  function badge(n: FlowNode, center = false) {
    return (
      <div
        dir="auto"
        class={`inline-flex max-w-full items-center gap-1.5 rounded-lg px-2 py-1 text-ui-sm font-medium @lg/flow:text-ui ${center ? "bg-card shadow-sm ring-1 ring-border" : "bg-secondary/80"}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          class="hidden size-4 shrink-0 @lg/flow:block"
          stroke={n.symbol === "check" ? "currentColor" : tint(n)}
          stroke-linecap="round"
          stroke-linejoin="round"
          fill="none"
          stroke-width="1.75"
        >
          <path d={icons[n.symbol ?? (center ? "route" : "source")]} />
        </svg>
        <span class="min-w-0 [overflow-wrap:anywhere]">{n.label}</span>
      </div>
    );
  }
  function side(list: readonly FlowNode[], right: boolean) {
    return (
      <div class="grid min-w-0 auto-rows-fr pt-14 @lg/flow:pt-5">
        <For each={list}>
          {(n) => (
            <div
              class={`flex min-w-0 flex-col justify-center gap-1 py-2 ${right ? "items-start text-left" : "items-end text-right"}`}
            >
              {badge(n)}
              <Show when={amount(n) !== undefined}>
                <span class="max-w-full px-1 text-ui font-medium tabular-nums [overflow-wrap:anywhere]">
                  {props.formatValue?.(n.value!) ?? number().format(n.value!)}
                </span>
              </Show>
              <Show when={n.detail}>
                <span
                  dir="auto"
                  class="max-w-full px-1 text-ui-sm text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {n.detail}
                </span>
              </Show>
            </div>
          )}
        </For>
      </div>
    );
  }
  return (
    <figure
      data-slot="flow-diagram"
      aria-label={props.label}
      class={cn("@container/flow min-w-0", props.class)}
    >
      <div
        dir="ltr"
        class="grid grid-cols-[27%_1fr_27%] gap-x-1 @lg/flow:grid-cols-[20%_1fr_20%] @lg/flow:gap-x-3"
      >
        {side(props.inputs, false)}
        <div
          class="relative grid min-w-0 place-items-center"
          style={{ "min-height": height() + "px" }}
        >
          <svg
            ref={svg}
            aria-hidden="true"
            class="absolute inset-x-0 bottom-0 h-[68%] w-full @lg/flow:h-[90%]"
            viewBox={`0 0 600 ${height()}`}
            preserveAspectRatio="none"
          >
            <For each={paths()}>
              {(p) => (
                <g>
                  <For each={p.bands}>
                    {(d, i) => (
                      <path
                        d={d}
                        fill={
                          i() === 0
                            ? "currentColor"
                            : p.node.tone === "danger"
                              ? tint(p.node)
                              : "var(--info-text)"
                        }
                        opacity={[0.095, 0.25, 0.57, 0.98][i()]}
                        data-spark={
                          p.active && i() === 3 && p.node.value !== undefined ? "" : undefined
                        }
                      />
                    )}
                  </For>
                  <path
                    d={`M${p.right ? 598 : 2} ${p.end - p.span / 2}v${p.span}`}
                    stroke={tint(p.node)}
                    stroke-width="3"
                    stroke-linecap="round"
                    opacity={p.active ? 1 : 0.38}
                    vector-effect="non-scaling-stroke"
                  />
                </g>
              )}
            </For>
            <path
              d={`M300 ${height() / 2 - 18}v36`}
              stroke="var(--info-text)"
              stroke-width="3"
              stroke-linecap="round"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <div class="flex max-w-full flex-col items-center gap-1 rounded-xl bg-card p-1 text-center absolute top-0 z-10">
            {badge(props.hub, true)}
            <Show when={amount(props.hub) !== undefined}>
              <strong class="max-w-full text-lg font-semibold tabular-nums [overflow-wrap:anywhere]">
                {props.formatValue?.(props.hub.value!) ?? number().format(props.hub.value!)}
              </strong>
            </Show>
            <Show when={props.hub.detail}>
              <strong class="text-xl font-semibold tabular-nums [overflow-wrap:anywhere]">
                {props.hub.detail}
              </strong>
            </Show>
          </div>
        </div>
        {side(props.outputs, true)}
      </div>
    </figure>
  );
}
