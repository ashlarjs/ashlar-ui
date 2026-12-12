import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { ControlSizeContext, useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { useFieldControl } from "./field";

/*
 * One well that holds an input (or textarea) plus addons: icons, text, buttons, a kbd.
 * The group owns the well, focus ring and height; the input inside is bare.
 *
 *   <InputGroup>
 *     <InputGroupAddon><SearchIcon /></InputGroupAddon>
 *     <InputGroupInput placeholder="Search" />
 *     <InputGroupAddon align="inline-end"><InputGroupButton>Go</InputGroupButton></InputGroupAddon>
 *   </InputGroup>
 */
export const inputGroupVariants = cva(
  "group/input-group relative flex w-full min-w-0 items-center bg-background shadow-well transition-[box-shadow,background-color] outline-none dark:bg-input/32 has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-ring has-[[data-slot=input-group-control][aria-invalid=true]]:ring-2 has-[[data-slot=input-group-control][aria-invalid=true]]:ring-destructive/30 has-[[data-slot=input-group-control]:disabled]:opacity-64 has-[textarea]:h-auto has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col",
  {
    variants: {
      size: {
        xs: "frame-sm frame-inset-0.5 h-6 text-ui-xs",
        sm: "frame-lg frame-inset-0.5 h-7 text-ui",
        default: "frame-lg frame-inset-1 h-8 text-ui",
        lg: "frame-lg frame-inset-1 h-9 text-ui-lg",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export type InputGroupProps = JSX.HTMLAttributes<HTMLDivElement> & { size?: ControlSize };

export function InputGroup(props: InputGroupProps) {
  const size = useControlSize(() => props.size);
  const rest = omit(props, "class", "size");
  return (
    <ControlSizeContext value={size()}>
      <div role="group" data-slot="input-group" data-size={size()} class={cn(inputGroupVariants({ size: size() }), props.class)} {...rest} />
    </ControlSizeContext>
  );
}

const addonVariants = cva(
  "flex shrink-0 cursor-text items-center gap-1.5 text-muted-foreground select-none [&>kbd]:rounded-[max(calc(var(--frame-inner-1)-var(--spacing)*0.5),min(var(--radius-xs),var(--radius-sm)))] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 group-data-[size=xs]/input-group:[&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      align: {
        "inline-start": "order-first ps-2.5 has-[>svg]:pe-2 has-[>kbd]:pe-2 has-[>button]:ps-1 group-data-[size=xs]/input-group:ps-2 group-data-[size=xs]/input-group:has-[>button]:ps-0.5",
        "inline-end": "order-last pe-2.5 has-[>svg]:ps-2 has-[>kbd]:ps-2 has-[>button]:pe-1 group-data-[size=xs]/input-group:pe-2 group-data-[size=xs]/input-group:has-[>button]:pe-0.5",
        "block-start": "order-first w-full justify-start px-2.5 pt-2",
        "block-end": "order-last w-full justify-start px-2.5 pb-2",
      },
    },
    defaultVariants: { align: "inline-start" },
  },
);

export type InputGroupAddonProps = JSX.HTMLAttributes<HTMLDivElement> & VariantProps<typeof addonVariants>;

/** Holds icons, text or buttons beside the control. A click on the addon focuses the input. */
export function InputGroupAddon(props: InputGroupAddonProps) {
  const rest = omit(props, "class", "align", "onMouseDown");
  return (
    <div
      data-slot="input-group-addon"
      data-align={props.align ?? "inline-start"}
      onMouseDown={(e) => {
        if (typeof props.onMouseDown === "function") props.onMouseDown(e);
        if (e.defaultPrevented || (e.target as HTMLElement).closest("button,a,input,[role=button]")) return;
        e.preventDefault();
        e.currentTarget.parentElement?.querySelector<HTMLElement>("[data-slot=input-group-control]")?.focus();
      }}
      class={cn(addonVariants({ align: props.align }), props.class)}
      {...rest}
    />
  );
}

const controlClass =
  "min-w-0 flex-1 border-0 bg-transparent text-[length:inherit] outline-none placeholder:text-muted-foreground/72 disabled:pointer-events-none";

export function InputGroupInput(props: JSX.InputHTMLAttributes<HTMLInputElement>) {
  const field = useFieldControl();
  const rest = omit(props, "class");
  return (
    <input
      data-slot="input-group-control"
      class={cn(
        controlClass,
        "h-full self-stretch px-2.5 group-data-[size=xs]/input-group:px-2 group-data-[size=lg]/input-group:px-3",
        "[[data-align=inline-start]~&]:ps-0 [&:has(~[data-align=inline-end])]:pe-0",
        props.class,
      )}
      {...field}
      {...rest}
    />
  );
}

export function InputGroupTextarea(props: JSX.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const field = useFieldControl();
  const rest = omit(props, "class");
  return (
    <textarea
      data-slot="input-group-control"
      class={cn(controlClass, "field-sizing-content min-h-16 w-full resize-none self-stretch px-2.5 py-2", props.class)}
      {...field}
      {...rest}
    />
  );
}

/** Plain text inside an addon, such as a unit or a URL prefix. */
export function InputGroupText(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return <span data-slot="input-group-text" class={cn("whitespace-nowrap", props.class)} {...rest} />;
}

/** A compact ghost button sized to sit inside the well, concentric with it. */
export function InputGroupButton(props: ButtonProps) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <Button
      data-slot="input-group-button"
      variant={props.variant ?? "ghost"}
      size={props.size ?? "xs"}
      class={cn(
        "rounded-inner group-data-[size=xs]/input-group:h-5 group-data-[size=xs]/input-group:data-[size=icon-xs]:w-5 group-data-[size=lg]/input-group:h-7 group-data-[size=lg]/input-group:data-[size=icon-xs]:w-7",
        props.class,
      )}
      {...rest}
    />
  );
}
