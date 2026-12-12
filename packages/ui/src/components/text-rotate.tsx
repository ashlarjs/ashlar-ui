import type { JSX } from "@solidjs/web";
import { createSignal, omit, onCleanup, onSettled } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { TextCascade } from "./text-cascade";

/*
 * A word that changes on a timer, its letters rolling to the next one while the box glides to the
 * new width: "Built for [teams · agencies · founders]".
 *
 *   Built for <TextRotate words={["teams", "agencies", "founders"]} />
 *
 * It pauses while hovered or focused, while off screen and while the tab is hidden. Screen readers
 * hear every word once, not each change. Under reduced motion it stays on the first word.
 */

export type TextRotateProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  words: string[];
  /** Milliseconds each word stays. Default 2400. */
  interval?: number;
  /** Milliseconds between neighbouring letters in the roll. Default 25. */
  stagger?: number;
  /** Stop on the current word. */
  paused?: boolean;
  /** Pause while the pointer or focus is on it. Default true. */
  pauseOnHover?: boolean;
  /** What screen readers hear. Default: the words joined with commas. */
  srText?: string;
  /** Called with the index of each new word. */
  onIndexChange?: (index: number) => void;
};

export function TextRotate(props: TextRotateProps) {
  const rest = omit(props, "words", "interval", "stagger", "paused", "pauseOnHover", "srText", "onIndexChange", "class");
  const [index, setIndex] = createSignal(0, { ownedWrite: true });
  let root!: HTMLSpanElement;
  let hovered = false;
  let visible = true;
  let timer: ReturnType<typeof setInterval> | undefined;
  onCleanup(() => clearInterval(timer));

  const held = () => props.paused || (props.pauseOnHover !== false && hovered) || !visible || document.hidden;

  onSettled(() => {
    if (reducedMotion() || props.words.length < 2) return;
    timer = setInterval(() => {
      if (held()) return;
      const next = (index() + 1) % props.words.length;
      setIndex(next);
      props.onIndexChange?.(next);
    }, props.interval ?? 2400);
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => (visible = entries.some((e) => e.isIntersecting)));
    io.observe(root);
    return () => io.disconnect();
  });

  return (
    <span
      ref={root}
      data-slot="text-rotate"
      class={cn("inline-block", props.class)}
      onPointerEnter={() => (hovered = true)}
      onPointerLeave={() => (hovered = false)}
      onFocusIn={() => (hovered = true)}
      onFocusOut={() => (hovered = false)}
      {...rest}
    >
      <span class="sr-only">{props.srText ?? props.words.join(", ")}</span>
      <span aria-hidden="true">
        <TextCascade text={props.words[index()] ?? ""} stagger={props.stagger} />
      </span>
    </span>
  );
}
