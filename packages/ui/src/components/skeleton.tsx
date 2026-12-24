import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

export const skeletonVariants = cva("block max-w-full min-w-0 bg-foreground/6 motion-reduce:animate-none", {
  variants: {
    shape: { default: "rounded-lg", circle: "rounded-full", card: "rounded-xl" },
    animation: {
      pulse: "animate-pulse",
      // The sheen is pinned to the viewport, so every skeleton on the page sweeps in step.
      sheen: "sheen animate-sheen bg-fixed bg-size-[200vw_100%]",
      none: "",
    },
  },
  defaultVariants: { shape: "default", animation: "pulse" },
});

export type SkeletonProps = JSX.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof skeletonVariants> & {
    /**
     * Sits the shape in a box as tall as the text line it replaces (`true` = 1lh, or any CSS length),
     * centred in it, so the row is exactly as tall as it will be with text.
     */
    line?: boolean | string;
  };

/**
 * Placeholder for content that is still loading. Size it with `class` (`h-4 w-32`, `size-8`).
 * The pulse or sheen stops under reduced motion.
 */
export function Skeleton(props: SkeletonProps) {
  const rest = omit(props, "class", "shape", "animation", "line");
  const bar = (cls?: string | false, attrs?: object) => (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      class={cn(skeletonVariants({ shape: props.shape, animation: props.animation }), cls)}
      {...attrs}
    />
  );
  return (
    <Show when={props.line} fallback={bar(props.class as string, rest)}>
      <div
        data-slot="skeleton-line"
        aria-hidden="true"
        class="flex items-center"
        style={{ height: props.line === true ? "1lh" : String(props.line) }}
      >
        {bar(cn("w-full", props.class as string), rest)}
      </div>
    </Show>
  );
}

export type SkeletonGroupProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "role"> & {
  /** What loads, for screen readers, e.g. "Loading runs". Default "Loading". */
  label?: string;
};

/**
 * Wraps the skeletons that stand in for one area: a busy status for screen readers, and a fade-in a
 * beat late, so a fast load never flashes them. Give it the real layout's class.
 */
export function SkeletonGroup(props: SkeletonGroupProps) {
  const labels = useLabels("skeleton");
  const rest = omit(props, "label", "class");
  return (
    <div
      data-slot="skeleton-group"
      role="status"
      aria-busy="true"
      aria-label={props.label ?? labels().loading}
      class={cn("animate-in fade-in-0 delay-150 duration-standard fill-mode-both", props.class)}
      {...rest}
    />
  );
}
