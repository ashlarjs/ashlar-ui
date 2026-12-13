import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, createUniqueId, omit, onSettled } from "solid-js";
import { cn } from "../lib/utils";

/*
 * GlowBorder: a band of iridescent light orbiting the rim of a rounded box, with a soft bloom
 * bleeding inward. Wrap a chat composer in it while the agent works, or any panel that is busy.
 *
 * The band is a dash on an SVG stroke of the box's outline (normalised to 100 units, so it travels
 * at a constant speed round the corners), drawn three times: a crisp line, a tight glow and a wide
 * bloom. GlowBorder paints the surface itself and lays the light over it, so the wrapped content
 * should not paint its own background:
 *
 *   <GlowBorder active={waiting()}>
 *     <Composer class="bg-transparent shadow-none" />
 *   </GlowBorder>
 *
 * `active` fades the light in and out. Under reduced motion the band holds still.
 */

export type GlowBorderProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "style"> & {
  /** Show the light. It fades in and out. Default true. */
  active?: boolean;
  /** Four CSS colours spread across the box, left to right. Default the `--glow-*` tokens. */
  colors?: [string, string, string, string];
  /** Seconds per lap. Default 4.5. */
  speed?: number;
  /** How much of the rim the band covers, in degrees of 360. Default 120. */
  arc?: number;
  /** Travel anticlockwise. */
  reverse?: boolean;
  /** Corner radius in px. Default a full pill. */
  radius?: number;
  /** Width of the crisp line in px. Default 2.5. */
  line?: number;
  /** How far the bloom bleeds inward, in px. 0 turns it off. Default 16. */
  bloom?: number;
  /** Overall strength of the light, 0–1. Default 0.7. */
  intensity?: number;
  /** Paint the surface behind the light (`bg-card`, raised). Default true. */
  surface?: boolean;
  style?: JSX.CSSProperties;
};

const DEFAULT_COLORS: [string, string, string, string] = ["var(--glow-1)", "var(--glow-2)", "var(--glow-3)", "var(--glow-4)"];
const BLURS = [14, 6, 0.5];

export function GlowBorder(props: GlowBorderProps) {
  const rest = omit(
    props,
    "active", "colors", "speed", "arc", "reverse", "radius", "line", "bloom", "intensity", "surface", "class", "style", "children",
  );
  const id = `ash-glow-${createUniqueId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [box, setBox] = createSignal({ w: 640, h: 52 });
  let clip!: HTMLSpanElement;
  onSettled(() => {
    const ro = new ResizeObserver(() => setBox({ w: Math.max(1, clip.clientWidth), h: Math.max(1, clip.clientHeight) }));
    ro.observe(clip);
    return () => ro.disconnect();
  });

  const colors = () => props.colors ?? DEFAULT_COLORS;
  const speed = () => props.speed ?? 4.5;
  const band = () => ((props.arc ?? 120) / 360) * 100;
  const rx = () => props.radius ?? box().h / 2;
  const line = () => props.line ?? 2.5;
  const bloom = () => props.bloom ?? 16;
  const corner = () => (props.radius !== undefined ? `${props.radius}px` : "9999px");

  // Path units per px, so each soft layer's head can sit a few px behind the crisp tip.
  const perimeter = () => {
    const { w, h } = box();
    const r = Math.min(rx(), w / 2, h / 2);
    return Math.max(1, 2 * (w + h) - 8 * r + 2 * Math.PI * r);
  };
  const units = (px: number) => (px * 100) / perimeter();
  // A layer's animation delay is its phase along the lap: a larger phase sits further back.
  const phase = (len: number, backPx: number) => (props.reverse ? units(backPx) : len - band() + units(backPx));

  const layers = () => {
    const l = line();
    const out = [{ width: l, blur: 0.5, opacity: 1, len: band(), back: 0 }, { width: l * 3.2, blur: 6, opacity: 0.8, len: band() * 0.95, back: 10 }];
    if (bloom() > 0) out.unshift({ width: bloom() * 2, blur: 14, opacity: 0.3, len: band() * 0.9, back: bloom() + 16 });
    return out;
  };

  return (
    <div data-slot="glow-border" data-active={props.active !== false ? "" : undefined} class={cn("group/glow relative", props.class)} style={props.style} {...rest}>
      <Show when={props.surface !== false}>
        <span aria-hidden="true" class="absolute inset-0 bg-card shadow-raised group-has-[:is(input,textarea):focus-visible:not([data-pointer-focus])]/glow:focus-border" style={{ "border-radius": corner() }} />
      </Show>
      <span
        ref={clip}
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-slow ease-ash"
        style={{ "border-radius": corner(), opacity: props.active !== false ? 1 : 0 }}
      >
        <svg width="100%" height="100%" viewBox={`0 0 ${box().w} ${box().h}`} preserveAspectRatio="none" style={{ opacity: String(props.intensity ?? 0.7) }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" style={{ "stop-color": colors()[0] }} />
              <stop offset="30%" style={{ "stop-color": colors()[1] }} />
              {/* The middle is a mix of the two inner colours, so the band never washes out to white. */}
              <stop offset="50%" style={{ "stop-color": `color-mix(in oklab, ${colors()[1]}, ${colors()[2]})` }} />
              <stop offset="70%" style={{ "stop-color": colors()[2] }} />
              <stop offset="100%" style={{ "stop-color": colors()[3] }} />
            </linearGradient>
            {/* SVG blur rather than a CSS filter: WebKit ignores CSS filters on SVG elements. */}
            <For each={BLURS}>
              {(b) => (
                <filter id={`${id}-b${String(b).replace(".", "_")}`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation={b} />
                </filter>
              )}
            </For>
          </defs>
          <For each={layers()}>
            {(layer) => (
              <rect
                class="glow-orbit"
                x="0"
                y="0"
                width={box().w}
                height={box().h}
                rx={rx()}
                pathLength={100}
                fill="none"
                stroke={`url(#${id})`}
                stroke-width={layer.width}
                stroke-linecap="round"
                stroke-dasharray={`${layer.len} ${100 - layer.len}`}
                filter={`url(#${id}-b${String(layer.blur).replace(".", "_")})`}
                style={{
                  opacity: String(layer.opacity),
                  animation: `ash-glow-orbit ${speed()}s linear ${(phase(layer.len, layer.back) * speed()) / 100}s infinite ${props.reverse ? "reverse" : "normal"}`,
                }}
              />
            )}
          </For>
        </svg>
      </span>
      <div class="relative">{props.children}</div>
    </div>
  );
}
