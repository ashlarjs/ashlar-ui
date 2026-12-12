import type { JSX } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * A fine line grid behind your content. It drifts slowly by one cell per loop and fades out towards
 * the edges; on first view a circle growing from the centre uncovers it.
 *
 *   <GridBackground class="h-80"><Hero /></GridBackground>
 *
 * Under reduced motion the grid stays still and appears without the reveal.
 */

export type GridDirection = "up" | "down" | "left" | "right" | "diagonal";

export type GridBackgroundProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Cell size in px. Default 48. */
  size?: number;
  /** Line colour. Defaults to a faint foreground. */
  color?: string;
  /** Seconds per cell; 0 keeps the grid still. Default 3. */
  speed?: number;
  /** Drift direction; "diagonal" runs from top right to bottom left. */
  direction?: GridDirection;
  /** Uncover the grid with a growing circle when it first comes into view. Default true. */
  reveal?: boolean;
  /** Radius of the edge fade, in % of the distance to the corners. Default 70. */
  fade?: number;
};

const OFFSETS: Record<GridDirection, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], diagonal: [-1, 1] };

export function GridBackground(props: GridBackgroundProps) {
  const rest = omit(props, "size", "color", "speed", "direction", "reveal", "fade", "class", "style", "children");
  const size = () => props.size ?? 48;
  let root!: HTMLDivElement;
  let cover!: HTMLDivElement;
  let lines!: HTMLDivElement;

  onSettled(() => {
    const reduce = reducedMotion();
    const runs: Animation[] = [];
    const speed = Math.max(props.speed ?? 3, 0);
    if (!reduce && speed > 0) {
      // The lines overhang by one cell on every side, so a shift by one cell loops seamlessly.
      const [dx, dy] = OFFSETS[props.direction ?? "diagonal"] ?? OFFSETS.diagonal;
      runs.push(
        lines.animate([{ transform: "translate(0, 0)" }, { transform: `translate(${dx * size()}px, ${dy * size()}px)` }], {
          duration: speed * 1000,
          iterations: Infinity,
        }),
      );
    }
    if (props.reveal === false || reduce || typeof IntersectionObserver === "undefined") {
      cover.style.clipPath = "";
      return () => runs.forEach((r) => r.cancel());
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        cover.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)" }], {
          duration: 1600,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        });
      },
      { threshold: 0.2 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      runs.forEach((r) => r.cancel());
    };
  });

  return (
    <div
      ref={root}
      data-slot="grid-background"
      class={cn("relative isolate overflow-hidden [--grid-line:color-mix(in_oklab,var(--foreground)_8%,transparent)]", props.class)}
      style={{ ...(props.color ? { "--grid-line": props.color } : {}), ...(typeof props.style === "object" ? props.style : {}) }}
      {...rest}
    >
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 z-0"
        style={{ "mask-image": `radial-gradient(ellipse at center, black 20%, transparent ${props.fade ?? 70}%)` }}
      >
        <div ref={cover} class="absolute inset-0 overflow-hidden" style={{ "clip-path": props.reveal === false ? undefined : "circle(0% at 50% 50%)" }}>
          <div
            ref={lines}
            class="absolute"
            style={{
              inset: `-${size()}px`,
              "background-image": "linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)",
              "background-size": `${size()}px ${size()}px`,
            }}
          />
        </div>
      </div>
      <div class="relative z-1 h-full">{props.children}</div>
    </div>
  );
}
