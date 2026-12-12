import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { XIcon } from "../icons";
import { cn } from "../lib/utils";
import { useLocale } from "./locale-provider";

/*
 * The small × that closes a dialog, panel, tab or chip. Quiet until hovered, with a hit area at
 * least as big as the glyph's box. The accessible name comes from the locale ("Close").
 */
export const closeButtonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center text-muted-foreground outline-none transition-colors duration-instant hover:bg-secondary hover:text-foreground active:bg-fill-active focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-64",
  {
    variants: {
      size: {
        xs: "size-5 rounded-control-sm [&_svg]:size-3",
        sm: "size-6 rounded-control-sm [&_svg]:size-3.5",
        default: "size-7 rounded-control-md [&_svg]:size-4",
        lg: "size-8 rounded-control [&_svg]:size-4",
      },
      shape: { square: "", round: "rounded-full" },
    },
    defaultVariants: { size: "default", shape: "square" },
  },
);

export type CloseButtonProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children"> &
  VariantProps<typeof closeButtonVariants> & {
    /** Accessible name. Default "Close" from the locale; say what closes when there are several. */
    label?: string;
  };

export function CloseButton(props: CloseButtonProps) {
  const locale = useLocale();
  const rest = omit(props, "class", "size", "shape", "label");
  return (
    <button
      type="button"
      data-slot="close-button"
      aria-label={props.label ?? locale.labels.close}
      class={cn(closeButtonVariants({ size: props.size, shape: props.shape }), props.class)}
      {...rest}
    >
      <XIcon aria-hidden="true" />
    </button>
  );
}
