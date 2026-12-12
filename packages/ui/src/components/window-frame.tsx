import type { JSX } from "@solidjs/web";
import { Show, createContext, omit, useContext } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/*
 * Desktop window chrome for showing a piece of UI as an app: a title bar with the three window
 * dots, then an inset body that follows the frame's corner (frame + frame-inner). `glass` lets a
 * picture behind it through; `solid` sits on plain pages.
 */
export const windowFrameVariants = cva("frame-3xl frame-p-1.5 flex flex-col rounded-3xl shadow-xl", {
  variants: { variant: { solid: "bg-shell", glass: "bg-shell/80 backdrop-blur-xl" } },
  defaultVariants: { variant: "solid" },
});

type WindowFrameSize = "sm" | "default";
const WindowFrameContext = createContext<WindowFrameSize>("default");

export function WindowFrame(props: JSX.HTMLAttributes<HTMLDivElement> & VariantProps<typeof windowFrameVariants> & { size?: WindowFrameSize }) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <WindowFrameContext value={props.size ?? "default"}>
      <div
        data-slot="window-frame"
        data-variant={props.variant ?? "solid"}
        data-size={props.size ?? "default"}
        class={cn(windowFrameVariants({ variant: props.variant }), props.class)}
        {...rest}
      />
    </WindowFrameContext>
  );
}

/** The title bar. Starts with the window dots unless `controls={false}`. */
export function WindowFrameBar(props: JSX.HTMLAttributes<HTMLDivElement> & { controls?: boolean }) {
  const rest = omit(props, "class", "controls", "children");
  const size = useContext(WindowFrameContext);
  return (
    <div data-slot="window-frame-bar" class={cn("relative flex shrink-0 items-center gap-3", size === "sm" ? "h-8 px-2.5" : "h-9 px-3", props.class)} {...rest}>
      <Show when={props.controls !== false}>
        <WindowFrameControls />
      </Show>
      {props.children}
    </div>
  );
}

/** The three window dots. Decoration only, so hidden from assistive tech. */
export function WindowFrameControls(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return (
    <span data-slot="window-frame-controls" aria-hidden="true" class={cn("flex gap-1.5", props.class)} {...rest}>
      <span class="size-2.5 rounded-full bg-foreground/15" />
      <span class="size-2.5 rounded-full bg-foreground/15" />
      <span class="size-2.5 rounded-full bg-foreground/15" />
    </span>
  );
}

/** The window title: beside the dots by default, or centred on the bar as a chip. */
export function WindowFrameTitle(props: JSX.HTMLAttributes<HTMLSpanElement> & { align?: "start" | "center" }) {
  const rest = omit(props, "class", "align");
  return (
    <span
      data-slot="window-frame-title"
      data-align={props.align ?? "start"}
      class={cn(
        props.align === "center"
          ? "absolute start-1/2 max-w-1/2 -translate-x-1/2 truncate rounded-md bg-foreground/5 px-3 py-0.5 text-ui-sm text-muted-foreground rtl:translate-x-1/2"
          : "min-w-0 truncate text-ui font-medium text-muted-foreground",
        props.class,
      )}
      {...rest}
    />
  );
}

/** Controls at the end of the bar. */
export function WindowFrameActions(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return <span data-slot="window-frame-actions" class={cn("ms-auto flex items-center", props.class)} {...rest} />;
}

/** The window's content, inset from the frame with a matching corner. */
export function WindowFrameBody(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="window-frame-body" class={cn("frame-inner min-h-0 grow overflow-hidden bg-background", props.class)} {...rest} />;
}
