import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { cva } from "class-variance-authority";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { FolderIcon } from "../icons";
import { cn } from "../lib/utils";
import { useFieldControl } from "./field";

// Heights match Button (xs 24, sm 28, default 32, lg 36) so a field and its button line up.
export const inputVariants = cva(
  "w-full min-w-0 bg-background shadow-well transition-[box-shadow,background-color] outline-none placeholder:text-muted-foreground/72 file:inline-flex file:border-0 file:bg-transparent file:font-medium focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-64 dark:bg-input/32 aria-invalid:ring-2 aria-invalid:ring-destructive/30",
  {
    variants: {
      size: {
        xs: "h-6 rounded-control-sm px-2 py-0.5 text-ui-xs file:h-5 file:text-ui-xs",
        sm: "h-7 rounded-control-md px-2.5 py-0.5 text-ui file:h-5 file:text-ui-sm",
        default: "h-8 rounded-lg px-2.5 py-1 text-ui file:h-6 file:text-ui-sm",
        lg: "h-9 rounded-lg px-3 py-1 text-ui-lg file:h-7 file:text-ui",
      },
    },
    defaultVariants: { size: "default" },
  },
);

const fileWrapperVariants = cva(
  "inline-flex w-full min-w-0 items-center bg-background shadow-well transition-[box-shadow,background-color] focus-within:ring-2 focus-within:ring-ring has-[:disabled]:pointer-events-none has-[:disabled]:opacity-64 dark:bg-input/32 has-[aria-invalid=true]:ring-2 has-[aria-invalid=true]:ring-destructive/30",
  {
    variants: {
      size: {
        xs: "h-6 gap-1.5 rounded-control-sm px-2 text-ui-xs",
        sm: "h-7 gap-2 rounded-control-md px-2.5 text-ui-sm",
        default: "h-8 gap-2 rounded-lg px-2.5 text-ui-sm",
        lg: "h-9 gap-2 rounded-lg px-3 text-ui",
      },
    },
    defaultVariants: { size: "default" },
  },
);

const fileInputClass: Record<ControlSize, string> = {
  xs: "file:text-ui-xs text-ui-xs",
  sm: "file:text-ui-sm text-ui-sm",
  default: "file:text-ui-sm text-ui-sm",
  lg: "file:text-ui text-ui",
};

export type InputProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "size"> & {
  size?: ControlSize;
  /** The native `size` attribute (visible width in characters). */
  htmlSize?: number;
};

export function Input(props: InputProps) {
  const rest = omit(props, "class", "size", "htmlSize", "type");
  const size = useControlSize(() => props.size);
  const field = useFieldControl();
  return (
    <Show
      when={props.type === "file"}
      fallback={
        <input
          type={props.type}
          size={props.htmlSize}
          data-slot="input"
          data-size={size()}
          class={cn(inputVariants({ size: size() }), props.class)}
          {...field}
          {...rest}
        />
      }
    >
      <div data-slot="input" data-type="file" data-size={size()} class={cn(fileWrapperVariants({ size: size() }), props.class)}>
        <FolderIcon class={cn("pointer-events-none shrink-0 text-muted-foreground", size() === "xs" ? "size-3.5" : "size-4")} />
        <input
          type="file"
          size={props.htmlSize}
          class={cn(
            "h-full min-w-0 flex-1 cursor-pointer bg-transparent py-0 text-muted-foreground outline-none file:me-2 file:inline-flex file:h-full file:cursor-pointer file:items-center file:border-0 file:bg-transparent file:font-medium file:text-foreground disabled:pointer-events-none",
            fileInputClass[size()],
          )}
          {...field}
          {...rest}
        />
      </div>
    </Show>
  );
}
