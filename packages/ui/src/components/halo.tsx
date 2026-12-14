import type { JSX } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * A wide arc of soft light sweeping across a coloured wash, with a fine grain over it.
 *
 *   <Halo class="min-h-[32rem] rounded-3xl"><Hero /></Halo>
 *
 * Plain DOM and CSS: a conic gradient masked to a ring, blurred twice (a crisp band and a wide
 * bloom), and an SVG noise tile. The arc sways slowly while on screen; under reduced motion it
 * holds still. The wash is mixed with the theme's background, so it is deep in dark mode and
 * pastel in light mode, and foreground text reads on both.
 */

export type HaloProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** The wash colour, any CSS colour. Defaults to the first chart colour. */
  color?: string;
  /** The arc's colour. Defaults to the wash colour lifted towards white. */
  glow?: string;
  /** Where the arc's brightest point sits, in degrees clockwise from the top of the ring. Default -35. */
  angle?: number;
  /** Seconds for one sway of the arc; 0 holds it still. Default 24. */
  speed?: number;
  /** Strength of the arc, 0 to 1. Default 0.8. */
  intensity?: number;
  /** Opacity of the grain, 0 to 1. Default 0.14; 0 turns it off. */
  grain?: number;
};

// A 160px feTurbulence tile, as a data URI so it costs no request.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
)}")`;

// A ring: transparent inside, a band near the edge, transparent outside.
const RING =
  "radial-gradient(closest-side, transparent 66%, #000 82%, #000 87%, transparent 98%)";

export function Halo(props: HaloProps) {
  const rest = omit(
    props,
    "color",
    "glow",
    "angle",
    "speed",
    "intensity",
    "grain",
    "class",
    "style",
    "children",
  );
  const color = () => props.color ?? "var(--chart-1)";
  const glow = () => props.glow ?? `color-mix(in oklab, ${color()} 25%, white)`;
  const arc = () =>
    `conic-gradient(from ${(props.angle ?? -35) - 90}deg, transparent 0deg, ${glow()} 90deg, transparent 190deg, transparent 360deg)`;
  let root!: HTMLDivElement;
  let sweep!: HTMLDivElement;

  onSettled(() => {
    const speed = props.speed ?? 24;
    if (reducedMotion() || speed <= 0) return;
    const run = sweep.animate(
      [
        { transform: "rotate(-9deg)", opacity: 0.85 },
        { transform: "rotate(9deg)", opacity: 1 },
        { transform: "rotate(-9deg)", opacity: 0.85 },
      ],
      { duration: speed * 1000, iterations: Infinity, easing: "ease-in-out" },
    );
    if (typeof IntersectionObserver === "undefined") return () => run.cancel();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) run.play();
      else run.pause();
    });
    io.observe(root);
    return () => {
      io.disconnect();
      run.cancel();
    };
  });

  return (
    <div
      ref={root}
      data-slot="halo"
      class={cn("relative isolate overflow-hidden", props.class)}
      style={{
        background: `radial-gradient(130% 100% at 25% 0%, color-mix(in oklab, ${color()} 62%, var(--background)), color-mix(in oklab, ${color()} 82%, var(--background)) 55%, color-mix(in oklab, ${color()} 70%, var(--background)))`,
        ...(typeof props.style === "object" ? props.style : {}),
      }}
      {...rest}
    >
      <div
        aria-hidden="true"
        data-slot="halo-arc"
        class="pointer-events-none absolute inset-0 z-0"
        style={{ opacity: Math.min(Math.max(props.intensity ?? 0.8, 0), 1) }}
      >
        {/* An ellipse centred off the bottom-right corner, so its upper-left arc crosses the panel
            from the top edge down to the left, whatever the panel's proportions. */}
        <div class="absolute top-[12%] left-[30%] h-[176%] w-[130%]">
          <div ref={sweep} class="absolute inset-0 will-change-transform">
            {/* Wide bloom, then the band itself. */}
            <div
              class="absolute inset-0 rounded-[50%]"
              style={{
                background: arc(),
                "mask-image": RING,
                filter: "blur(56px)",
                opacity: 0.85,
              }}
            />
            <div
              class="absolute inset-[3%] rounded-[50%]"
              style={{
                background: arc(),
                "mask-image": RING,
                filter: "blur(10px)",
              }}
            />
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        data-slot="halo-grain"
        class="pointer-events-none absolute inset-0 z-0 mix-blend-overlay"
        style={{ "background-image": GRAIN, opacity: props.grain ?? 0.14 }}
      />
      <div class="relative z-1 h-full">{props.children}</div>
    </div>
  );
}
