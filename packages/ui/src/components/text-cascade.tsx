import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, omit, onSettled, untrack } from "solid-js";
import { animate } from "motion";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * A label whose letters roll, left to right, to a new value: the old letters lift out as the new ones
 * land, and the box glides to the new width. Use it for a button label that changes ("Save" →
 * "Saved") or a status word.
 *
 *   <TextCascade text={saved() ? "Saved" : "Save"} />
 *
 * Under reduced motion the words cross-fade.
 */

export type TextCascadeProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** The current text. Changing it rolls the letters to the new value. */
  text: string;
  /** Milliseconds between neighbouring letters. Default 25. */
  stagger?: number;
  /** Glide the box between the old and new widths (otherwise it snaps). Default true. */
  animateWidth?: boolean;
};

/** Clipped above and below for the roll; open at the sides, so letters can land past a growing box. */
const OPEN_CLIP = "inset(0 -100vw)";
/** While the box shrinks: the right edge clips too. */
const SHRINK_CLIP = "inset(0 0 0 -100vw)";

export function TextCascade(props: TextCascadeProps) {
  const rest = omit(props, "text", "stagger", "animateWidth", "class", "style");
  let root!: HTMLSpanElement;
  let sizer!: HTMLSpanElement;
  let mounted = false;
  let width = 0;

  const layer = (text: string, split: boolean) => {
    const el = document.createElement("span");
    el.setAttribute("aria-hidden", "true");
    el.className = "absolute top-[0.1em] left-0 inline-block whitespace-pre";
    if (!split) el.textContent = text;
    else
      for (const ch of Array.from(text)) {
        const s = document.createElement("span");
        s.className = "inline-block whitespace-pre will-change-[transform,filter,opacity]";
        s.textContent = ch;
        el.append(s);
      }
    return el;
  };

  onSettled(() => {
    mounted = true;
    width = sizer.offsetWidth;
  });

  // Effects never compare: a caller that recomputes the same text would roll it onto itself. The
  // memo compares with ===, so only a real change rolls.
  const text = createMemo(() => props.text);

  createEffect(
    text,
    (text) => {
      const old = root.querySelector<HTMLElement>(":scope > [data-layer]:last-of-type");
      const reduce = reducedMotion();
      const next = layer(text, mounted && !reduce);
      next.dataset.layer = "";
      root.append(next);
      if (!mounted || !old) return;

      const step = (untrack(() => props.stagger) ?? 25) / 1000;
      let exitDone: Promise<unknown> = Promise.resolve();
      if (reduce) {
        animate(next, { opacity: [0, 1] }, { duration: DURATION.quick });
        animate(old, { opacity: 0 }, { duration: DURATION.quick * 0.75 }).then(() => old.remove());
      } else {
        // Letters hold their slot: the letter at each position is what rolls.
        const incoming = Array.from(next.children) as HTMLElement[];
        incoming.forEach((el, i) =>
          animate(
            el,
            { opacity: [0, 1], y: ["100%", "0%"], filter: ["blur(3px)", "blur(0px)"] },
            { duration: DURATION.standard, ease: EASE_OUT, delay: i * step },
          ),
        );
        const outgoing = old.children.length ? (Array.from(old.children) as HTMLElement[]) : [old];
        // Exits run faster, at half the stagger, so the old word's tail lingers a beat.
        exitDone = Promise.all(
          outgoing.map((el, i) =>
            animate(el, { opacity: 0, y: "-100%", filter: "blur(3px)" }, { duration: DURATION.quick, ease: [0.4, 0, 1, 1], delay: i * step * 0.5 }),
          ),
        ).then(() => old.remove());
      }

      const to = sizer.offsetWidth;
      // Shrinking, the old word's tail would hang past the narrowing box: clip the right edge too
      // until the roll ends. Growing keeps it open, so new letters may land ahead of the box.
      const shrinking = !reduce && width && to < width;
      if (shrinking) root.style.clipPath = SHRINK_CLIP;
      else if (!reduce) root.style.clipPath = OPEN_CLIP;
      const widthDone =
        untrack(() => props.animateWidth) !== false && !reduce && width && to !== width
          ? animate(root, { width: [`${width}px`, `${to}px`] }, { duration: DURATION.calm, ease: EASE_OUT }).then(() => (root.style.width = ""))
          : Promise.resolve();
      if (shrinking)
        void Promise.all([widthDone, exitDone]).then(() => {
          if (root.style.clipPath === SHRINK_CLIP) root.style.clipPath = OPEN_CLIP;
        });
      width = to;
    },
  );

  return (
    <span
      ref={root}
      data-slot="text-cascade"
      class={cn("relative -my-[0.1em] inline-block py-[0.1em] align-baseline whitespace-pre", props.class)}
      style={{ "clip-path": OPEN_CLIP, ...(typeof props.style === "object" ? props.style : {}) }}
      {...rest}
    >
      <span ref={sizer} aria-hidden="true" class="invisible inline-block whitespace-pre">
        {props.text}
      </span>
      <span class="sr-only">{props.text}</span>
    </span>
  );
}
