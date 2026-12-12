import type { JSX } from "@solidjs/web";
import { createSignal, omit, onCleanup, onSettled } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * A container whose height follows its content smoothly: when what is inside grows or shrinks
 * (a tab switches, a list gains a row, an error appears) the box eases to the new height instead
 * of jumping. Content is measured with a ResizeObserver, so any change counts, not only props.
 *
 *   <AutoHeight class="rounded-2xl bg-card">
 *     <Show when={open()}>…</Show>
 *   </AutoHeight>
 *
 * Overflow is clipped only while it moves, so focus rings and shadows inside are not cut off at rest.
 * The first measurement never animates, and under reduced motion it never animates at all.
 */

export type AutoHeightProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Turn the animation off; the box still sizes to its content. */
  disabled?: boolean;
  /** Classes for the inner wrapper that is measured (padding goes here, not on the outer box). */
  contentClass?: string;
  /** Called once the height settles after a change. */
  onHeightChange?: (height: number) => void;
};

export function AutoHeight(props: AutoHeightProps) {
  const rest = omit(props, "disabled", "contentClass", "onHeightChange", "onTransitionEnd", "class", "children", "style");
  const [height, setHeight] = createSignal<number | null>(null, { ownedWrite: true });
  const [moving, setMoving] = createSignal(false, { ownedWrite: true });
  let outer!: HTMLDivElement;
  let inner!: HTMLDivElement;
  let observer: ResizeObserver | undefined;
  let fallback: ReturnType<typeof setTimeout> | undefined;

  const still = () => !!props.disabled || reducedMotion();

  onSettled(() => {
    let hidden = false;
    observer = new ResizeObserver(() => {
      // Inside a hidden panel everything measures 0: wait, then snap into place when shown.
      if (!inner.getClientRects().length) {
        hidden = true;
        return;
      }
      const next = inner.offsetHeight;
      const prev = height();
      if (prev === next) {
        hidden = false;
        return;
      }
      if (prev === null || hidden || still()) {
        hidden = false;
        setHeight(next);
        setMoving(false);
        if (prev !== null) props.onHeightChange?.(next);
        return;
      }
      setMoving(true);
      setHeight(next);
      // In case transitionend never comes (interrupted, hidden tab): stop clipping anyway.
      clearTimeout(fallback);
      fallback = setTimeout(() => moving() && finish(), 600);
    });
    observer.observe(inner);
  });
  onCleanup(() => {
    observer?.disconnect();
    clearTimeout(fallback);
  });

  const finish = () => {
    clearTimeout(fallback);
    setMoving(false);
    const h = height();
    if (h !== null) props.onHeightChange?.(h);
  };

  return (
    <div
      ref={outer}
      data-slot="auto-height"
      data-moving={moving() ? "" : undefined}
      class={cn(
        "data-moving:overflow-hidden",
        !still() && "transition-[height] duration-standard ease-ash motion-reduce:transition-none",
        props.class,
      )}
      style={{ ...(props.style as JSX.CSSProperties | undefined), height: height() === null ? undefined : `${height()}px` }}
      onTransitionEnd={(e: TransitionEvent) => {
        if (e.target === outer && e.propertyName === "height") finish();
        const own = props.onTransitionEnd;
        if (typeof own === "function") (own as (e: TransitionEvent) => void)(e);
      }}
      {...rest}
    >
      <div ref={inner} data-slot="auto-height-content" class={cn("flow-root", props.contentClass)}>
        {props.children}
      </div>
    </div>
  );
}
