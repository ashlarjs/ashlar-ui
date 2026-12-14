import type { JSX } from "@solidjs/web";
import { createEffect, omit, onSettled } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * A short streak of light that travels around an element's border, to mark the one card that is
 * live, featured or running.
 *
 *   <BorderBeam class="rounded-xl bg-card p-6 shadow-raised">…</BorderBeam>
 *
 * The streak is a conic gradient turned by one animated angle, masked down to a ring. Under reduced
 * motion, and in browsers without registered custom properties, the whole ring glows still instead.
 */

export type BorderBeamProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Seconds per lap. Default 6. */
  duration?: number;
  /** Ring width in px. Default 1. */
  width?: number;
  /** Streak colour. Defaults to the primary colour. */
  color?: string;
  /** Streak length in degrees of the lap. Default 80. */
  length?: number;
  /** Hold the streak where it is. */
  paused?: boolean;
};

const RING_MASK = "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)";

let registered: boolean | undefined;
/** Registers `--beam-angle` as an animatable angle, once per page. */
function registerAngle(): boolean {
  if (registered !== undefined) return registered;
  try {
    CSS.registerProperty({ name: "--beam-angle", syntax: "<angle>", inherits: false, initialValue: "0deg" });
    registered = true;
  } catch (e) {
    // Already registered (another copy of this module, or hot reload) still works.
    registered = e instanceof DOMException && e.name === "InvalidModificationError";
  }
  return registered;
}

export function BorderBeam(props: BorderBeamProps) {
  const rest = omit(props, "duration", "width", "color", "length", "paused", "class", "style", "children");
  let ring!: HTMLDivElement;
  let run: Animation | undefined;
  const color = () => props.color ?? "var(--primary)";
  const length = () => Math.min(Math.max(props.length ?? 80, 10), 360);

  onSettled(() => {
    if (reducedMotion() || !registerAngle()) {
      ring.style.background = `color-mix(in oklab, ${color()} 45%, transparent)`;
      return;
    }
    ring.style.background = `conic-gradient(from var(--beam-angle), transparent 0deg ${360 - length()}deg, ${color()} 360deg)`;
    run = ring.animate([{ "--beam-angle": "0deg" }, { "--beam-angle": "360deg" }] as Keyframe[], {
      duration: Math.max(props.duration ?? 6, 0.5) * 1000,
      iterations: Infinity,
    });
    if (props.paused) run.pause();
    return () => {
      run?.cancel();
      run = undefined;
    };
  });

  createEffect(
    () => !!props.paused,
    (paused) => {
      if (run) paused ? run.pause() : run.play();
    },
  );

  return (
    <div
      data-slot="border-beam"
      class={cn("relative isolate", props.class)}
      style={typeof props.style === "object" ? props.style : undefined}
      {...rest}
    >
      {props.children}
      <div
        ref={ring}
        aria-hidden="true"
        data-slot="border-beam-ring"
        class="pointer-events-none absolute inset-0 z-1 rounded-[inherit]"
        style={{ padding: `${props.width ?? 1}px`, mask: RING_MASK, "mask-composite": "exclude" }}
      />
    </div>
  );
}
