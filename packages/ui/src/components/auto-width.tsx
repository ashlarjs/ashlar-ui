import type { JSX } from "@solidjs/web";
import { createSignal, omit, onCleanup, onSettled } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * The sideways twin of AutoHeight: an inline box whose width follows its content smoothly, so a
 * label that changes ("Playing" → "Paused", "Copy" → "Copied") eases the row around it instead of
 * jumping. Content is measured with a ResizeObserver and kept on one line.
 *
 *   <AutoWidth>{playing() ? "Reading aloud" : "Paused"}</AutoWidth>
 *
 * Overflow is clipped only while it moves. The first measurement never animates, and under reduced
 * motion it never animates at all.
 */

export type AutoWidthProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  /** Turn the animation off; the box still sizes to its content. */
  disabled?: boolean;
  /** Classes for the inner span that is measured (padding goes here, not on the outer box). */
  contentClass?: string;
};

export function AutoWidth(props: AutoWidthProps) {
  const rest = omit(props, "disabled", "contentClass", "onTransitionEnd", "class", "children", "style");
  const [width, setWidth] = createSignal<number | null>(null, { ownedWrite: true });
  const [moving, setMoving] = createSignal(false, { ownedWrite: true });
  let outer!: HTMLSpanElement;
  let inner!: HTMLSpanElement;
  let observer: ResizeObserver | undefined;
  let fallback: ReturnType<typeof setTimeout> | undefined;

  const still = () => !!props.disabled || reducedMotion();

  onSettled(() => {
    observer = new ResizeObserver(() => {
      // Hidden (display: none) measures 0: keep the last width and snap once shown.
      if (!inner.getClientRects().length) return;
      const next = inner.offsetWidth;
      const prev = width();
      if (prev === next) return;
      if (prev === null || still()) {
        setWidth(next);
        setMoving(false);
        return;
      }
      setMoving(true);
      setWidth(next);
      clearTimeout(fallback);
      fallback = setTimeout(() => setMoving(false), 600);
    });
    observer.observe(inner);
  });
  onCleanup(() => {
    observer?.disconnect();
    clearTimeout(fallback);
  });

  return (
    <span
      ref={outer}
      data-slot="auto-width"
      data-moving={moving() ? "" : undefined}
      class={cn(
        "inline-block max-w-full align-bottom data-moving:overflow-hidden",
        !still() && "transition-[width] duration-standard ease-ash motion-reduce:transition-none",
        props.class,
      )}
      style={{ ...(props.style as JSX.CSSProperties | undefined), width: width() === null ? undefined : `${width()}px` }}
      onTransitionEnd={(e: TransitionEvent) => {
        if (e.target === outer && e.propertyName === "width") {
          clearTimeout(fallback);
          setMoving(false);
        }
        const own = props.onTransitionEnd;
        if (typeof own === "function") (own as (e: TransitionEvent) => void)(e);
      }}
      {...rest}
    >
      <span ref={inner} data-slot="auto-width-content" class={cn("inline-block w-max whitespace-nowrap", props.contentClass)}>
        {props.children}
      </span>
    </span>
  );
}
