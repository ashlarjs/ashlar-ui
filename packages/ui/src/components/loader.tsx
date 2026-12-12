import type { JSX } from "@solidjs/web";
import { For, Show, omit, onSettled } from "solid-js";
import { cn } from "../lib/utils";
import { reducedMotion } from "../lib/motion";

/*
 * Loading indicator in eight styles, in the text colour. Every loop runs on the Web Animations
 * API (no injected CSS), on opacity and transforms only, so it stays on the compositor. Staggered
 * parts start at negative offsets that divide the period, so they run in phase from the first
 * frame. Under reduced motion moving parts swap to a soft fade, and secondary parts hide.
 */

export type LoaderVariant = "spinner" | "ring" | "dots" | "bars" | "pulse" | "ripple" | "orbit" | "typing";
/** `default` is an alias of `md`, matching the other components' size names. */
export type LoaderSize = "xs" | "sm" | "md" | "default" | "lg";
const SIZES: Record<LoaderSize, number> = { xs: 12, sm: 16, md: 24, default: 24, lg: 32 };
const IN_OUT = "cubic-bezier(0.45,0,0.55,1)";

type Reduce = "keep" | "fade" | "hide";

/** Starts one looping part once it is in the DOM; `phase` (0–1) is how far into the loop it starts late. */
function loop(frames: Keyframe[], duration: number, easing: string, phase = 0, reduce: Reduce = "fade") {
  // Created here, in the render that asks for the ref: a ref callback cannot create effects.
  let el: Element | undefined;
  onSettled(() => {
    if (!el) return;
    const reduced = reducedMotion();
    if (reduced && reduce === "hide") {
      (el as HTMLElement).style.display = "none";
      return;
    }
    const fade = reduced && reduce === "fade";
    const a = el.animate(fade ? [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }] : frames, {
      duration: (fade ? Math.max(duration, 1.4) : duration) * 1000,
      easing: fade ? IN_OUT : easing,
      iterations: Infinity,
      delay: phase ? -(1 - phase) * duration * 1000 : 0,
    });
    return () => a.cancel();
  });
  return (node: Element) => {
    el = node;
  };
}

type PartProps = { s: number; d: (seconds: number) => number };

function SpinnerPart(p: PartProps) {
  // Opacity only, so it keeps running under reduced motion.
  const ticks = 8;
  return (
    <svg width={p.s} height={p.s} viewBox="0 0 24 24" fill="none">
      <For each={Array.from({ length: ticks }, (_, i) => i)}>
        {(i) => (
          <rect
            ref={loop([{ opacity: 1 }, { opacity: 0.2 }], p.d(0.9), "linear", i / ticks, "keep")}
            x={10.75}
            y={1.5}
            width={2.5}
            height={6.5}
            rx={1.25}
            fill="currentColor"
            transform={`rotate(${(360 / ticks) * i} 12 12)`}
          />
        )}
      </For>
    </svg>
  );
}

function Ring(p: PartProps) {
  return (
    <svg
      ref={loop([{ rotate: "0deg" }, { rotate: "360deg" }], p.d(0.8), "linear")}
      width={p.s}
      height={p.s}
      viewBox="0 0 24 24"
      fill="none"
      style={{ "transform-origin": "center" }}
    >
      <circle cx={12} cy={12} r={9.5} stroke="currentColor" stroke-opacity={0.18} stroke-width={3} />
      <path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" stroke="currentColor" stroke-width={3} stroke-linecap="round" />
    </svg>
  );
}

function Dots(p: PartProps) {
  const size = () => Math.max(3, Math.round(p.s / 4.5));
  const lift = () => `0 ${-size() * 0.9}px`;
  return (
    <span class="flex items-center" style={{ height: `${p.s}px`, gap: `${size() * 0.6}px` }}>
      <For each={[0, 1, 2]}>
        {(i) => (
          <span
            ref={loop(
              [
                { translate: "0 0", opacity: 0.55, offset: 0 },
                { translate: lift(), opacity: 1, offset: 0.4 },
                { translate: "0 0", opacity: 0.55, offset: 0.8 },
                { translate: "0 0", opacity: 0.55, offset: 1 },
              ],
              p.d(0.9),
              IN_OUT,
              (i * 2) / 15,
            )}
            class="block rounded-full bg-current"
            style={{ width: `${size()}px`, height: `${size()}px` }}
          />
        )}
      </For>
    </span>
  );
}

function Bars(p: PartProps) {
  const w = () => Math.max(2, Math.round(p.s / 8));
  return (
    <span class="flex items-center" style={{ height: `${p.s}px`, gap: `${w() * 0.75}px` }}>
      <For each={[0, 1, 2, 3]}>
        {(i) => (
          <span
            ref={loop([{ scale: "1 0.35" }, { scale: "1 1" }, { scale: "1 0.35" }], p.d(0.9), IN_OUT, i / 9)}
            class="block rounded-full bg-current"
            style={{ width: `${w()}px`, height: `${p.s * 0.8}px` }}
          />
        )}
      </For>
    </span>
  );
}

const wave = (from: number, peak: number) => [
  { scale: String(from), opacity: 0, offset: 0 },
  { opacity: peak, offset: 0.18, easing: "cubic-bezier(0.33,0,0.67,1)" },
  { scale: "1", opacity: 0, offset: 1 },
];

function Pulse(p: PartProps) {
  const core = 0.38;
  return (
    <span class="relative flex items-center justify-center" style={{ width: `${p.s}px`, height: `${p.s}px` }}>
      {/* The halo spawns at the core's size with opacity 0 as the core finishes its breath, so the reset is invisible. */}
      <span
        ref={loop(wave(core, 0.4), p.d(1.4), "cubic-bezier(0.25,0.4,0.45,1)", 0, "hide")}
        class="absolute inset-0 rounded-full bg-current opacity-0"
      />
      <span
        ref={loop([{ scale: "1" }, { scale: "0.82" }, { scale: "1" }], p.d(1.4), IN_OUT)}
        class="relative block rounded-full bg-current"
        style={{ width: `${p.s * core}px`, height: `${p.s * core}px` }}
      />
    </span>
  );
}

function Ripple(p: PartProps) {
  const rings = 3;
  return (
    <span class="relative block" style={{ width: `${p.s}px`, height: `${p.s}px` }}>
      <For each={[0, 1, 2]}>
        {(i) => (
          <span
            ref={loop(wave(0.15, 1), p.d(1.8), "cubic-bezier(0.3,0.5,0.5,1)", i / rings, i ? "hide" : "fade")}
            class="absolute inset-0 rounded-full border-current opacity-0"
            style={{ "border-width": `${Math.max(1.5, p.s / 14)}px` }}
          />
        )}
      </For>
    </span>
  );
}

function Orbit(p: PartProps) {
  const size = () => Math.max(3, p.s / 5);
  return (
    <span class="relative block" style={{ width: `${p.s}px`, height: `${p.s}px` }}>
      <span
        class="absolute rounded-full bg-current opacity-30"
        style={{ width: `${size()}px`, height: `${size()}px`, left: `${(p.s - size()) / 2}px`, top: `${(p.s - size()) / 2}px` }}
      />
      <For each={[0, 1]}>
        {(i) => (
          <span class="absolute inset-0" style={{ rotate: `${i * 180}deg` }}>
            <span ref={loop([{ rotate: "0deg" }, { rotate: "360deg" }], p.d(1.1), "cubic-bezier(0.6,0.1,0.4,0.9)")} class="absolute inset-0">
              <span
                class="absolute rounded-full bg-current"
                style={{ width: `${size()}px`, height: `${size()}px`, left: `${(p.s - size()) / 2}px`, top: "0", opacity: i ? 0.6 : 1 }}
              />
            </span>
          </span>
        )}
      </For>
    </span>
  );
}

function Typing(p: PartProps) {
  const size = () => Math.max(3, Math.round(p.s / 5.5));
  return (
    <span
      class="flex items-center justify-center rounded-full bg-current/12"
      style={{ height: `${p.s}px`, "padding-inline": `${p.s * 0.32}px`, gap: `${size() * 0.7}px` }}
    >
      <For each={[0, 1, 2]}>
        {(i) => (
          <span
            ref={loop(
              [
                { opacity: 0.3, scale: "0.85", translate: "0 0" },
                { opacity: 1, scale: "1.1", translate: `0 ${-size() * 0.35}px` },
                { opacity: 0.3, scale: "0.85", translate: "0 0" },
              ],
              p.d(1.1),
              IN_OUT,
              i / 6,
            )}
            class="block rounded-full bg-current"
            style={{ width: `${size()}px`, height: `${size()}px` }}
          />
        )}
      </For>
    </span>
  );
}

const PARTS: Record<LoaderVariant, (props: PartProps) => JSX.Element> = {
  spinner: SpinnerPart,
  ring: Ring,
  dots: Dots,
  bars: Bars,
  pulse: Pulse,
  ripple: Ripple,
  orbit: Orbit,
  typing: Typing,
};

export type LoaderProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  variant?: LoaderVariant;
  size?: LoaderSize;
  /** Multiplier on animation speed; 2 is twice as fast. */
  speed?: number;
  /** Announced to screen readers. Default "Loading". */
  label?: string;
};

/**
 * Loading indicator in eight styles. Inherits `currentColor`, so set colour with a text-* class.
 * Reduced motion swaps movement for a soft fade.
 */
export function Loader(props: LoaderProps) {
  const rest = omit(props, "class", "variant", "size", "speed", "label");
  const variant = () => props.variant ?? "spinner";
  const size = () => props.size ?? "md";
  const d = (seconds: number) => {
    const rate = props.speed && props.speed > 0 ? props.speed : 1;
    return +(seconds / rate).toFixed(3);
  };
  return (
    <span
      role="status"
      data-slot="loader"
      data-variant={variant()}
      data-size={size() === "default" ? "md" : size()}
      aria-label={props.label ?? "Loading"}
      class={cn("inline-flex shrink-0 items-center justify-center text-current", props.class)}
      {...rest}
    >
      <Show when={variant()} keyed>
        {(v) => PARTS[v]({ s: SIZES[size()], d })}
      </Show>
    </span>
  );
}
