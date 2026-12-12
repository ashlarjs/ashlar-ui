import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit, untrack } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Text that scrambles through random glyphs from its old value to its new one, settling left to
 * right. The final value sizes the box, so the width never jumps. Under reduced motion it swaps.
 *
 *   <TextScramble value={status()} />
 */

const DEFAULT_GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=?/";

export type TextScrambleProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** The text to show. Changing it scrambles from the old value to the new one. */
  value: string;
  /** Total time in ms. Defaults scale with length (360–900ms). */
  duration?: number;
  /** Characters sampled while a position is unresolved. */
  glyphs?: string;
  /** Also scramble in on first render. */
  scrambleOnMount?: boolean;
  /** Called once the new value has fully resolved. */
  onComplete?: () => void;
};

export function TextScramble(props: TextScrambleProps) {
  const rest = omit(props, "value", "duration", "glyphs", "scrambleOnMount", "onComplete", "class");
  const [display, setDisplay] = createSignal(untrack(() => (props.scrambleOnMount ? "" : props.value)));
  let previous: string | null = untrack(() => (props.scrambleOnMount ? "" : null));

  createEffect(
    () => props.value,
    (value) => {
      const from = previous ?? value;
      previous = value;
      const glyphs = untrack(() => props.glyphs ?? DEFAULT_GLYPHS);
      if (from === value || reducedMotion() || !glyphs) {
        setDisplay(value);
        return;
      }
      const target = Array.from(value);
      const source = Array.from(from);
      const length = Math.max(target.length, source.length);
      const total = untrack(() => props.duration) ?? Math.min(900, Math.max(360, length * 34));
      // Each position resolves at its own moment, left to right with a little jitter.
      const resolveAt = Array.from({ length }, (_, i) => Math.min(1, (i / length) * 0.75 + Math.random() * 0.25));
      const pick = () => glyphs[Math.floor(Math.random() * glyphs.length)];
      const start = performance.now();
      let frame = 0;
      let last = 0;
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / total);
        if (now - last > 45 || progress === 1) {
          last = now;
          let out = "";
          for (let i = 0; i < length; i++) {
            const ch = target[i];
            if (progress >= resolveAt[i]!) out += ch ?? "";
            else if (ch === " " || (ch === undefined && source[i] === " ")) out += " ";
            else out += pick();
          }
          setDisplay(out);
        }
        if (progress < 1) frame = requestAnimationFrame(tick);
        else {
          setDisplay(value);
          props.onComplete?.();
        }
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    },
  );

  return (
    <span data-slot="text-scramble" class={cn("relative inline-block align-bottom whitespace-pre", props.class)} {...rest}>
      <span aria-hidden="true" class="invisible">
        {props.value}
      </span>
      <span aria-hidden="true" data-slot="text-scramble-display" class="absolute inset-0 overflow-hidden">
        {display()}
      </span>
      <span class="sr-only">{props.value}</span>
    </span>
  );
}
