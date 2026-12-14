import type { JSX } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { pauseOffscreen, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Text with a band of light sweeping across it, for "Thinking…" and other in-progress labels.
 *
 *   <TextShimmer>Generating summary…</TextShimmer>
 *
 * Under reduced motion the text stays still in its base colour.
 */

export type TextShimmerProps = JSX.HTMLAttributes<HTMLElement> & {
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4";
  /** Seconds for one sweep. Default 2.2. */
  duration?: number;
  /** Width of the bright band; 14 spans about half the text. */
  spread?: number;
};

/**
 * The gradient is sized from the band so the band starts fully left of the text and ends fully
 * right of it: the loop restarts while nothing bright is on screen.
 */
function bandGeometry(spread: number) {
  const half = Math.max(0.04, spread / 60);
  const size = 2 + 2 * half + 0.1;
  const edge = (half / size) * 100;
  return { size: size * 100, edge, core: edge * 0.35 };
}

export function TextShimmer(props: TextShimmerProps) {
  const rest = omit(props, "as", "duration", "spread", "class", "style", "ref");
  const Tag = dynamic(() => props.as ?? "span");
  let el!: HTMLElement;
  const geometry = () => bandGeometry(props.spread ?? 14);
  const at = (offset: number) => `${(50 + offset).toFixed(2)}%`;
  /* A moving alpha mask rather than background-clip: text, so the band also lights children that
     sit on their own layers (rolling letters, icons). */
  const dim = "rgb(0 0 0 / var(--shimmer-dim))";
  const mask = () =>
    `linear-gradient(100deg, ${dim} ${at(-geometry().edge)}, rgb(0 0 0) ${at(-geometry().core)}, rgb(0 0 0) ${at(geometry().core)}, ${dim} ${at(geometry().edge)})`;

  onSettled(() => {
    if (reducedMotion()) return;
    const sweep = el.animate(
      [
        { maskPosition: "100% 0", webkitMaskPosition: "100% 0" },
        { maskPosition: "0% 0", webkitMaskPosition: "0% 0" },
      ],
      {
        duration: (props.duration ?? 2.2) * 1000,
        easing: "cubic-bezier(0.4, 0.1, 0.6, 0.9)",
        iterations: Infinity,
      },
    );
    const stop = pauseOffscreen(el, () => [sweep]);
    return () => {
      stop();
      sweep.cancel();
    };
  });

  return (
    <Tag
      ref={(node: HTMLElement) => {
        el = node;
        if (typeof props.ref === "function") (props.ref as (el: HTMLElement) => void)(node);
      }}
      data-slot="text-shimmer"
      class={cn(
        "inline-block text-foreground [--shimmer-dim:0.5]",
        "motion-reduce:text-muted-foreground motion-reduce:[mask-image:none]! motion-reduce:[-webkit-mask-image:none]!",
        props.class,
      )}
      style={{
        "mask-image": mask(),
        "-webkit-mask-image": mask(),
        "mask-size": `${geometry().size.toFixed(1)}% 100%`,
        "-webkit-mask-size": `${geometry().size.toFixed(1)}% 100%`,
        "mask-repeat": "no-repeat",
        "-webkit-mask-repeat": "no-repeat",
        "mask-position": "50% 0",
        "-webkit-mask-position": "50% 0",
        ...(typeof props.style === "object" ? props.style : {}),
      }}
      {...rest}
    />
  );
}
