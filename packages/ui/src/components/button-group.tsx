import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/*
 * Joins buttons (and inputs, selects) into one control: inner corners go square and
 * outline groups share one soft outer surface with a single hairline divider between cells.
 * Nest groups with a gap to space clusters apart.
 */
export const buttonGroupVariants = cva(
  "flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 " +
    "rounded-control has-[>[data-variant=outline]]:relative has-[>[data-variant=outline]]:bg-card has-[>[data-variant=outline]]:shadow-raised " +
    "has-[>[data-size=sm]]:rounded-control-md has-[>[data-size=xs]]:rounded-control-sm has-[>[data-size=icon-sm]]:rounded-control-md has-[>[data-size=icon-xs]]:rounded-control-sm " +
    "has-[>[data-variant=outline]]:after:pointer-events-none has-[>[data-variant=outline]]:after:absolute has-[>[data-variant=outline]]:after:inset-0 has-[>[data-variant=outline]]:after:rounded-[inherit] has-[>[data-variant=outline]]:after:shadow-border " +
    "has-[>[data-variant=outline]]:[&>[data-variant=outline]]:bg-transparent has-[>[data-variant=outline]]:[&>[data-variant=outline]]:shadow-none has-[>[data-variant=outline]]:[&>[data-variant=outline]]:focus-key:focus-border has-[>[data-variant=outline]]:[&>[data-variant=outline]]:hover:bg-secondary has-[>[data-variant=outline]]:[&>[data-variant=outline]]:aria-expanded:bg-secondary " +
    "has-[>[data-variant=outline]]:[&>[data-slot=input]]:bg-transparent has-[>[data-variant=outline]]:[&>[data-slot=input]]:shadow-none",
  {
    variants: {
      orientation: {
        // Siblings are matched by data-slot, not :first/:last-child, so portal markers beside a trigger don't square its outer corners.
        // A group of groups is spaced with a gap, so its children keep all four corners.
        horizontal:
          "not-has-[>[data-slot=button-group]]:[&>[data-slot]~[data-slot]]:rounded-s-none not-has-[>[data-slot=button-group]]:[&>[data-slot]:has(~[data-slot])]:rounded-e-none " +
          "has-[>[data-variant=outline]]:[&>[data-slot]:not([data-slot=button-group-separator])+[data-slot]:not([data-slot=button-group-separator])]:border-s " +
          "has-[>[data-variant=outline]]:[&>[data-slot]:not([data-slot=button-group-separator])+[data-slot]:not([data-slot=button-group-separator])]:border-border/50",
        vertical:
          "flex-col not-has-[>[data-slot=button-group]]:[&>[data-slot]~[data-slot]]:rounded-t-none not-has-[>[data-slot=button-group]]:[&>[data-slot]:has(~[data-slot])]:rounded-b-none " +
          "has-[>[data-variant=outline]]:[&>[data-slot]:not([data-slot=button-group-separator])+[data-slot]:not([data-slot=button-group-separator])]:border-t " +
          "has-[>[data-variant=outline]]:[&>[data-slot]:not([data-slot=button-group-separator])+[data-slot]:not([data-slot=button-group-separator])]:border-border/50",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

export type ButtonGroupProps = JSX.HTMLAttributes<HTMLDivElement> & VariantProps<typeof buttonGroupVariants>;

export function ButtonGroup(props: ButtonGroupProps) {
  const rest = omit(props, "class", "orientation");
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={props.orientation ?? "horizontal"}
      class={cn(buttonGroupVariants({ orientation: props.orientation }), props.class)}
      {...rest}
    />
  );
}

/** Static text or an icon in the row, on the same well as an input. */
export function ButtonGroupText(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="button-group-text"
      class={cn(
        "flex items-center gap-1.5 rounded-control bg-secondary px-2.5 text-ui font-medium text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        props.class,
      )}
      {...rest}
    />
  );
}

/** A hairline between filled buttons that would otherwise touch. */
export function ButtonGroupSeparator(props: JSX.HTMLAttributes<HTMLDivElement> & { orientation?: "horizontal" | "vertical" }) {
  const rest = omit(props, "class", "orientation");
  const o = () => props.orientation ?? "vertical";
  return (
    <div
      role="separator"
      aria-orientation={o()}
      data-slot="button-group-separator"
      class={cn("shrink-0 self-stretch bg-border/50", o() === "vertical" ? "w-px" : "h-px", props.class)}
      {...rest}
    />
  );
}
