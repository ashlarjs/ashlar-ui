import type { JSX } from "@solidjs/web";
import { For, createMemo, omit, onSettled } from "solid-js";
import { reducedMotion, watchVisible } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Content that scrolls past in an endless loop: logos, testimonials, a ticker.
 *
 *   <Marquee><Logo /><Logo /><Logo /></Marquee>
 *
 * It pauses while hovered, while something inside has focus and while off screen, and stays still
 * under reduced motion.
 */

export type MarqueeProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Scroll direction. Default "left". */
  direction?: "left" | "right" | "up" | "down";
  /** Seconds for one full loop of the content. Default 30. */
  duration?: number;
  /** Space between items (any CSS length). Default 1rem. */
  gap?: string;
  /** Pause while hovered or while something inside has focus. Default true. */
  pauseOnHover?: boolean;
  /** Fade the leading and trailing edges. Default true. */
  fade?: boolean;
  /** Copies of the content in the track. Raise it when the items are narrower than the container. Default 2. */
  repeat?: number;
};

export function Marquee(props: MarqueeProps) {
  const rest = omit(props, "direction", "duration", "gap", "pauseOnHover", "fade", "repeat", "class", "style", "children");
  const vertical = () => props.direction === "up" || props.direction === "down";
  const copies = createMemo(() => Array.from({ length: Math.max(2, Math.floor(props.repeat ?? 2)) }, (_, i) => i));
  const gap = () => props.gap ?? "1rem";
  let root!: HTMLDivElement;

  onSettled(() => {
    if (reducedMotion()) return;
    const axis = vertical() ? "Y" : "X";
    const tracks = Array.from(root.querySelectorAll<HTMLElement>("[data-slot=marquee-track]"));
    const runs = tracks.map((t) =>
      t.animate([{ transform: `translate${axis}(0)` }, { transform: `translate${axis}(calc(-100% - ${gap()}))` }], {
        duration: (props.duration ?? 30) * 1000,
        iterations: Infinity,
        direction: props.direction === "right" || props.direction === "down" ? "reverse" : "normal",
      }),
    );
    let hovered = false;
    let focused = false;
    let onScreen = true;
    const sync = () => {
      const pause = !onScreen || (props.pauseOnHover !== false && (hovered || focused));
      for (const r of runs) pause ? r.pause() : r.play();
    };
    const enter = () => ((hovered = true), sync());
    const leave = () => ((hovered = false), sync());
    const focusIn = () => ((focused = true), sync());
    const focusOut = (e: FocusEvent) => ((focused = root.contains(e.relatedTarget as Node | null)), sync());
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", focusIn);
    root.addEventListener("focusout", focusOut);
    const unwatch = watchVisible(root, (v) => ((onScreen = v), sync()));
    return () => {
      unwatch();
      for (const r of runs) r.cancel();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", focusIn);
      root.removeEventListener("focusout", focusOut);
    };
  });

  return (
    <div
      ref={root}
      data-slot="marquee"
      data-orientation={vertical() ? "vertical" : "horizontal"}
      // min-h-0 / min-w-0: the root has no clip of its own, but must still shrink to the box it's given.
      class={cn("flex min-h-0 min-w-0", vertical() ? "flex-col" : "flex-row", props.class)}
      style={props.style}
      {...rest}
    >
      {/* The viewport clips and fades, not the root, so a ring or shadow on the root stays visible. */}
      <div
        data-slot="marquee-viewport"
        class={cn(
          "flex min-h-0 min-w-0 flex-1 overflow-hidden",
          vertical() ? "flex-col px-1" : "flex-row py-1",
          props.fade !== false &&
            (vertical()
              ? "[mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]"
              : "[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"),
        )}
        style={{ gap: gap() }}
      >
        <For each={copies()}>
          {(copy) => (
            <div
              data-slot="marquee-track"
              aria-hidden={copy > 0 ? "true" : undefined}
              inert={copy > 0 ? true : undefined}
              class={cn("flex shrink-0 items-center justify-around", vertical() ? "flex-col" : "flex-row")}
              style={{ gap: gap() }}
            >
              {props.children}
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
