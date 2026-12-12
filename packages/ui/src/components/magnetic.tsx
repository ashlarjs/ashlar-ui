import type { JSX } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { animate } from "motion";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Wraps any element so it leans toward the cursor while the cursor is near, then springs home.
 * Only fine pointers (mouse, trackpad) get the effect, and it is off under reduced motion.
 *
 *   <Magnetic><Button>Get started</Button></Magnetic>
 */

export type MagneticProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  /** How far the content follows the cursor, as a fraction of the cursor's offset from centre. Default 0.3. */
  strength?: number;
  /** Extra pull zone around the element, in px. Default 24. */
  range?: number;
  /** Turns the effect off (the content sits still). */
  disabled?: boolean;
  /** Spring for the follow and the snap back. No overshoot by default. */
  spring?: { stiffness?: number; damping?: number; mass?: number };
};

const DEFAULT_SPRING = { stiffness: 260, damping: 26, mass: 0.4 };

export function Magnetic(props: MagneticProps) {
  const rest = omit(props, "strength", "range", "disabled", "spring", "class", "children");
  let anchor!: HTMLSpanElement;
  let inner!: HTMLSpanElement;

  onSettled(() => {
    if (props.disabled || reducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const spring = { type: "spring" as const, ...DEFAULT_SPRING, ...props.spring };
    let frame = 0;
    let at = { x: 0, y: 0 };
    const move = (x: number, y: number) => {
      if (x === at.x && y === at.y) return;
      at = { x, y };
      animate(inner, { x, y }, spring);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // The anchor never moves (only its child does), so its rect is a stable reference.
        const rect = anchor.getBoundingClientRect();
        const range = props.range ?? 24;
        const strength = props.strength ?? 0.3;
        const inside =
          event.clientX >= rect.left - range &&
          event.clientX <= rect.right + range &&
          event.clientY >= rect.top - range &&
          event.clientY <= rect.bottom + range;
        if (inside) move((event.clientX - (rect.left + rect.width / 2)) * strength, (event.clientY - (rect.top + rect.height / 2)) * strength);
        else move(0, 0);
      });
    };
    const reset = () => move(0, 0);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  });

  return (
    <span ref={anchor} data-slot="magnetic" class={cn("inline-flex", props.class)} {...rest}>
      <span ref={inner} class="inline-flex will-change-transform">
        {props.children}
      </span>
    </span>
  );
}
