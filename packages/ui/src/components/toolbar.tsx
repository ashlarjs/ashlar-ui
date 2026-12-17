import { ToggleButton as KToggle } from "@kobalte/core/toggle-button";
import type { JSX } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { WithTooltip } from "./tooltip";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * A roving-focus row of controls: `Tab` enters and leaves the toolbar as one stop, arrow keys move
 * between its items, `Home` / `End` jump to the ends. `floating` is the popover surface used for
 * selection bubbles; `inset` sits in a well.
 * shortcut: roving focus is written here because Kobalte has no toolbar primitive; swap it if one lands.
 */

export const toolbarVariants = cva("flex items-center gap-0.5 outline-none data-[orientation=vertical]:flex-col", {
  variants: {
    variant: {
      default: "",
      floating: "frame-xl frame-p-1 w-fit bg-popover text-popover-foreground shadow-surface",
      inset: "frame-lg frame-p-0.5 w-fit bg-muted shadow-well",
    },
  },
  defaultVariants: { variant: "default" },
});

const itemClass =
  "inline-flex h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-inner px-1.5 data-[size=label]:gap-1 data-[size=label]:px-2 text-ui font-medium whitespace-nowrap text-muted-foreground no-underline outline-none select-none transition-colors duration-instant hover:bg-secondary hover:text-foreground focus-key:focus-border disabled:pointer-events-none disabled:opacity-64 data-disabled:pointer-events-none data-disabled:opacity-64 data-pressed:bg-fill-active data-pressed:text-foreground aria-expanded:bg-secondary aria-expanded:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const ITEM = "[data-toolbar-item]:not(:disabled):not([data-disabled])";

export type ToolbarProps = JSX.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof toolbarVariants> & {
    orientation?: "horizontal" | "vertical";
    /** Wrap arrow-key focus at the ends. Default true. */
    loop?: boolean;
  };

export function Toolbar(props: ToolbarProps) {
  let root!: HTMLDivElement;
  const rest = omit(props, "class", "variant", "orientation", "loop");
  const items = () => Array.from(root.querySelectorAll<HTMLElement>(ITEM)).filter((el) => el.closest("[data-slot=toolbar]") === root);

  /** Only one item is in the tab order: the last one focused (the first at the start). */
  function rove(current?: HTMLElement) {
    const all = items();
    const pick = current && all.includes(current) ? current : all[0];
    for (const el of all) el.tabIndex = el === pick ? 0 : -1;
  }

  onSettled(() => rove());

  function onKeyDown(e: KeyboardEvent) {
    const vertical = props.orientation === "vertical";
    const next = vertical ? "ArrowDown" : "ArrowRight";
    const prev = vertical ? "ArrowUp" : "ArrowLeft";
    if (![next, prev, "Home", "End"].includes(e.key)) return;
    const target = e.target as HTMLElement;
    // Arrow keys belong to a text field while it has focus.
    if (target.tagName === "INPUT" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
    const all = items();
    const i = all.indexOf(target.closest<HTMLElement>("[data-toolbar-item]") ?? target);
    if (i < 0) return;
    const loop = props.loop !== false;
    let to = i;
    if (e.key === "Home") to = 0;
    else if (e.key === "End") to = all.length - 1;
    else if (e.key === next) to = i + 1 >= all.length ? (loop ? 0 : i) : i + 1;
    else to = i - 1 < 0 ? (loop ? all.length - 1 : i) : i - 1;
    e.preventDefault();
    all[to]?.focus();
  }

  return (
    <div
      ref={root}
      role="toolbar"
      data-slot="toolbar"
      data-variant={props.variant ?? "default"}
      data-orientation={props.orientation ?? "horizontal"}
      aria-orientation={props.orientation ?? "horizontal"}
      onKeyDown={onKeyDown}
      onFocusIn={(e) => rove((e.target as HTMLElement).closest<HTMLElement>("[data-toolbar-item]") ?? undefined)}
      class={cn(toolbarVariants({ variant: props.variant }), props.class)}
      {...rest}
    />
  );
}

export function ToolbarGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      role="group"
      data-slot="toolbar-group"
      class={cn("flex items-center gap-0.5 in-data-[orientation=vertical]:flex-col", props.class)}
      {...rest}
    />
  );
}

type ItemSize = {
  /** `icon` (square, default) or `label` (text and icon, a little more padding). */
  size?: "icon" | "label";
  /** Shown on hover and focus. Defaults to `aria-label`, which marks an icon-only item; `false` turns it off. */
  tooltip?: JSX.Element | false;
};

/** An icon item's tooltip: its `aria-label`, unless one is given or turned off. */
const itemTip = (props: ItemSize & { "aria-label"?: unknown }) => {
  if (props.tooltip === false) return undefined;
  const label = typeof props["aria-label"] === "string" ? props["aria-label"] : undefined;
  return props.tooltip ?? ((props.size ?? "icon") === "icon" ? label : undefined);
};

/** A toolbar action. Give icon-only buttons an `aria-label`. */
export function ToolbarButton(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & ItemSize) {
  const rest = omit(props, "class", "size", "tooltip");
  return <WithTooltip tip={itemTip(props)} type="button" data-toolbar-item="" data-slot="toolbar-button" data-size={props.size ?? "icon"} class={cn(itemClass, props.class)} {...rest} />;
}

export type ToolbarToggleProps = KobalteAttrs<Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "type" | "disabled">> &
  ItemSize & {
    pressed?: boolean;
    defaultPressed?: boolean;
    onChange?: (pressed: boolean) => void;
    disabled?: boolean;
  };

/** A pressed / unpressed item (bold, italic) inside the toolbar's focus loop. */
export function ToolbarToggle(props: ToolbarToggleProps) {
  const rest = omit(props, "class", "size", "tooltip");
  return <KToggle as={WithTooltip} tip={itemTip(props)} data-toolbar-item="" data-slot="toolbar-toggle" data-size={props.size ?? "icon"} class={cn(itemClass, props.class)} {...rest} />;
}

export function ToolbarLink(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const rest = omit(props, "class");
  return <a data-toolbar-item="" data-slot="toolbar-link" class={cn(itemClass, "text-foreground underline-offset-4 hover:underline", props.class)} {...rest} />;
}

export function ToolbarInput(props: JSX.InputHTMLAttributes<HTMLInputElement>) {
  const rest = omit(props, "class");
  return (
    <input
      data-toolbar-item=""
      data-slot="toolbar-input"
      class={cn("h-7 min-w-0 rounded-inner bg-transparent px-2 text-ui outline-none placeholder:text-muted-foreground/72 focus-key:focus-border", props.class)}
      {...rest}
    />
  );
}

export function ToolbarSeparator(props: { class?: string }) {
  return (
    <div
      role="separator"
      data-slot="toolbar-separator"
      class={cn(
        "mx-0.5 h-4 w-px shrink-0 bg-border in-data-[orientation=vertical]:mx-0 in-data-[orientation=vertical]:my-0.5 in-data-[orientation=vertical]:h-px in-data-[orientation=vertical]:w-4",
        props.class,
      )}
    />
  );
}
