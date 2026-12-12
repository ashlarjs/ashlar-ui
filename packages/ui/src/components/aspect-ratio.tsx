import type { JSX } from "@solidjs/web";
import { createContext, createEffect, omit, useContext } from "solid-js";
import { animate } from "motion";
import { cn } from "../lib/utils";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";

/*
 * A responsive frame locked to a width / height ratio. Changing `ratio` morphs the frame's
 * height to its new shape; AspectRatioImage is cover-cropped, so the crop follows the frame
 * instead of stretching. Reduced motion jumps straight to the end.
 */

const RATIO_MORPH = { duration: DURATION.calm, ease: EASE_OUT } as const;
const AspectRatioContext = createContext<() => number>(() => 1);

export type AspectRatioProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Width divided by height, e.g. 16 / 9. */
  ratio?: number;
  /** Animate ratio changes. Reduced motion always skips the movement. Default true. */
  animated?: boolean;
  /** Corner radius in px. Default 20. */
  radius?: number;
  /** Classes for the content layer (alignment, padding, overlays). */
  contentClass?: string;
};

export function AspectRatio(props: AspectRatioProps) {
  const rest = omit(props, "class", "contentClass", "ratio", "animated", "radius", "style", "children");
  const ratio = () => (Number.isFinite(props.ratio) && props.ratio! > 0 ? props.ratio! : 1);
  let el!: HTMLDivElement;
  let last: number | undefined;

  createEffect(ratio, (r) => {
    const prev = last;
    last = r;
    if (prev === undefined || prev === r || props.animated === false || reducedMotion() || !el) return;
    // Spring the height between the two shapes, then hand layout back to aspect-ratio.
    const from = el.offsetWidth / prev;
    const to = el.offsetWidth / r;
    const a = animate(el, { height: [`${from}px`, `${to}px`] }, RATIO_MORPH);
    void a.then(() => (el.style.height = ""));
    return () => {
      a.stop();
      el.style.height = "";
    };
  });

  return (
    <AspectRatioContext value={ratio}>
      <div
        ref={el}
        data-slot="aspect-ratio"
        class={cn("relative w-full min-w-0 overflow-hidden bg-muted shadow-well", props.class)}
        style={{
          ...(typeof props.style === "object" ? props.style : {}),
          "aspect-ratio": String(ratio()),
          "border-radius": `${props.radius ?? 20}px`,
        }}
        {...rest}
      >
        <div data-slot="aspect-ratio-content" class={cn("absolute inset-0", props.contentClass)}>
          {props.children}
        </div>
      </div>
    </AspectRatioContext>
  );
}

export type AspectRatioImageProps = JSX.ImgHTMLAttributes<HTMLImageElement> & {
  alt: string;
  /** Intrinsic width in px, so the browser reserves space before the image loads. */
  width?: number;
  /** Intrinsic height in px. */
  height?: number;
};

/** Cover-cropped image that fills its AspectRatio frame at every ratio. */
export function AspectRatioImage(props: AspectRatioImageProps) {
  const rest = omit(props, "class");
  useContext(AspectRatioContext);
  return (
    <img
      data-slot="aspect-ratio-image"
      draggable={false}
      class={cn("absolute inset-0 block size-full object-cover select-none", props.class)}
      {...rest}
    />
  );
}
