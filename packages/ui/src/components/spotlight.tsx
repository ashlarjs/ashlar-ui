import type { JSX } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { cn } from "../lib/utils";

/*
 * A soft light that follows the pointer across a surface, and brightens the border nearest to it.
 *
 *   <Spotlight class="rounded-xl border bg-card p-6">…</Spotlight>
 *
 * The light fades in on hover and out on leave. It follows the pointer directly, with no easing, so
 * it is not motion in the reduced-motion sense. Touch screens never show it.
 */

export type SpotlightProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Radius of the light in px. Default 320. */
  size?: number;
  /** Colour of the light on the surface. Defaults to a faint primary. */
  color?: string;
  /** Colour the border takes near the pointer; `false` leaves the border alone. Defaults to the primary colour. */
  ring?: string | false;
};

const RING_MASK = "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)";

export function Spotlight(props: SpotlightProps) {
  const rest = omit(props, "size", "color", "ring", "class", "style", "children");
  let root!: HTMLDivElement;

  onSettled(() => {
    // The ring lies over the element's own border, so it needs that border's width.
    root.style.setProperty("--spot-border", getComputedStyle(root).borderTopWidth);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = root.getBoundingClientRect();
      root.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
      root.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
      root.dataset.lit = "";
    };
    const leave = () => delete root.dataset.lit;
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  });

  const light = (color: string, size: number) =>
    `radial-gradient(${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${color}, transparent 70%)`;
  const layer =
    "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-(--duration-calm) group-data-[lit]/spotlight:opacity-100 motion-reduce:transition-none";

  return (
    <div
      ref={root}
      data-slot="spotlight"
      class={cn("group/spotlight relative isolate", props.class)}
      style={typeof props.style === "object" ? props.style : undefined}
      {...rest}
    >
      <div
        aria-hidden="true"
        class={cn(layer, "-z-1")}
        style={{ background: light(props.color ?? "color-mix(in oklab, var(--primary) 14%, transparent)", props.size ?? 320) }}
      />
      {props.ring !== false && (
        <div
          aria-hidden="true"
          class={cn(layer, "z-1")}
          style={{
            background: light(props.ring ?? "var(--primary)", (props.size ?? 320) * 0.6),
            mask: RING_MASK,
            "mask-composite": "exclude",
            inset: "calc(-1 * var(--spot-border, 0px))",
            padding: "max(var(--spot-border, 1px), 1px)",
          }}
        />
      )}
      {props.children}
    </div>
  );
}
