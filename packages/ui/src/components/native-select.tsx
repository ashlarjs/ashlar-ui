import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cva } from "class-variance-authority";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { ChevronsUpDownIcon } from "../icons";
import { cn } from "../lib/utils";
import { useFieldControl } from "./field";

// Same well, heights and text as Input; the browser draws the option list.
export const nativeSelectVariants = cva(
  "w-full min-w-0 cursor-pointer appearance-none bg-background shadow-well transition-[box-shadow,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-64 dark:bg-input/32 aria-invalid:ring-2 aria-invalid:ring-destructive/30 [&>option]:bg-popover [&>option]:text-popover-foreground",
  {
    variants: {
      size: {
        xs: "h-6 rounded-control-sm ps-2 pe-6 text-ui-xs",
        sm: "h-7 rounded-control-md ps-2.5 pe-7 text-ui",
        default: "h-8 rounded-lg ps-2.5 pe-8 text-ui",
        lg: "h-9 rounded-lg ps-3 pe-8 text-ui-lg",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export type NativeSelectProps = Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, "size"> & {
  size?: ControlSize;
  /** The native `size` attribute (visible rows). */
  htmlSize?: number;
};

/** The browser's own select, styled as a field. Best on touch devices and in long forms. */
export function NativeSelect(props: NativeSelectProps) {
  const size = useControlSize(() => props.size);
  const field = useFieldControl();
  const rest = omit(props, "class", "size", "htmlSize");
  return (
    <div data-slot="native-select-wrapper" class={cn("relative w-full min-w-0", props.class)}>
      <select data-slot="native-select" data-size={size()} size={props.htmlSize} class={nativeSelectVariants({ size: size() })} {...field} {...rest} />
      <ChevronsUpDownIcon
        aria-hidden="true"
        class={cn("pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground", size() === "xs" ? "end-1.5 size-3" : "end-2.5 size-3.5")}
      />
    </div>
  );
}

export function NativeSelectOption(props: JSX.OptionHTMLAttributes<HTMLOptionElement>) {
  return <option data-slot="native-select-option" {...props} />;
}

export function NativeSelectOptGroup(props: JSX.OptgroupHTMLAttributes<HTMLOptGroupElement>) {
  return <optgroup data-slot="native-select-optgroup" {...props} />;
}
