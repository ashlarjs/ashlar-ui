import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cn } from "../lib/utils";

export function Label(props: JSX.LabelHTMLAttributes<HTMLLabelElement>) {
  const rest = omit(props, "class");
  return (
    <label
      data-slot="label"
      class={cn(
        "flex items-center gap-2 text-ui leading-none font-medium select-none",
        // Inside a group marked data-disabled="true" (e.g. a disabled field row).
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
        // Label after its control: native inputs use :disabled, primitive controls set data-disabled.
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-50",
        // Label wrapping its control: mute the text only, the control dims itself.
        "has-disabled:cursor-not-allowed has-disabled:text-muted-foreground has-data-disabled:cursor-not-allowed has-data-disabled:text-muted-foreground",
        props.class,
      )}
      {...rest}
    />
  );
}
