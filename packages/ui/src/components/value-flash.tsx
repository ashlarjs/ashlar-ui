import type { JSX } from "@solidjs/web";
import { createEffect, omit } from "solid-js";
import { cn } from "../lib/utils";

/*
 * Flashes behind a value when it changes: green when it rises, red when it falls, like a price
 * ticking on a trading screen.
 *
 *   <ValueFlash value={price()}>{formatPrice(price())}</ValueFlash>
 *
 * It flashes only on a change after the first render. A colour fade is not movement, so it still
 * plays under reduced motion. The direction is only colour: if it matters, show it in the text too
 * (a sign or an arrow).
 */

export type ValueFlashProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** The value to watch. Numbers flash by direction; anything else flashes in the primary colour. */
  value: unknown;
  /** Treat a rise as bad and a fall as good, as for a cost or a drawdown. */
  invert?: boolean;
  /** Fade length in ms. Default 900. */
  duration?: number;
  children?: JSX.Element;
};

export function ValueFlash(props: ValueFlashProps) {
  const rest = omit(props, "value", "invert", "duration", "class", "children");
  let el!: HTMLSpanElement;
  let seen = false;
  let prev: unknown;

  createEffect(
    () => props.value,
    (next) => {
      const before = prev;
      prev = next;
      if (!seen) {
        seen = true;
        return;
      }
      if (Object.is(before, next) || !el) return;
      let tone = "var(--primary)";
      if (typeof next === "number" && typeof before === "number") {
        const up = next > before !== !!props.invert;
        tone = up ? "var(--success)" : "var(--destructive)";
        el.dataset.direction = next > before ? "up" : "down";
      }
      const run = el.animate(
        [
          { backgroundColor: `color-mix(in oklab, ${tone} 28%, transparent)`, boxShadow: `0 0 12px color-mix(in oklab, ${tone} 35%, transparent)` },
          { backgroundColor: "transparent", boxShadow: "0 0 0 transparent" },
        ],
        { duration: props.duration ?? 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
      return () => run.cancel();
    },
  );

  return (
    <span ref={el} data-slot="value-flash" class={cn("-mx-1 inline-block rounded-sm px-1 tabular-nums", props.class)} {...rest}>
      {props.children}
    </span>
  );
}
