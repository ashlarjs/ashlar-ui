import { ToggleButton as KToggle } from "@kobalte/core/toggle-button";
import { ToggleGroup as KToggleGroup } from "@kobalte/core/toggle-group";
import type { JSX } from "@solidjs/web";
import { Show, createContext, omit, onSettled, useContext } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { trackSelected } from "../lib/glide";
import { WithTooltip } from "./tooltip";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * Toggles: a pressed state is a fill, and a press dips the toggle like a button. Sizes follow the button density.
 * In a single-choice group the fill is one surface that travels to the pressed item.
 * `tray` sets the items on a light track and raises the pressed ones, for a toolbar of marks.
 * For a one-of-many value with a sliding thumb, use SegmentedControl instead.
 * `tile` stacks a large icon over its label; put the glyph in ToggleGroupItemIcon.
 */
export const toggleVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-control text-ui font-medium whitespace-nowrap text-muted-foreground transition-[background-color,color,box-shadow,scale] duration-instant ease-out active:scale-97 motion-reduce:active:scale-100 outline-none select-none hover:text-foreground focus-key:focus-border data-disabled:pointer-events-none data-disabled:opacity-64 data-pressed:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "hover:bg-secondary data-pressed:bg-foreground/8 data-pressed:hover:bg-foreground/10",
        outline: "shadow-[inset_0_0_0_1px_var(--input)] hover:bg-secondary data-pressed:bg-secondary",
        tray: "hover:bg-foreground/5 data-pressed:bg-card data-pressed:shadow-raised data-pressed:hover:bg-card",
        tile: "group/toggle",
      },
      size: {
        default: "h-8 min-w-8 px-2.5",
        sm: "h-7 min-w-7 rounded-control-md px-2 [&_svg:not([class*='size-'])]:size-3.5",
        xs: "h-6 min-w-6 rounded-control-sm px-1.5 text-ui-xs [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-3 text-ui-lg",
      },
    },
    compoundVariants: [
      {
        variant: "tile",
        size: ["default", "sm", "xs", "lg"],
        class: "h-auto min-w-auto shrink flex-col gap-2.5 rounded-xl px-0 py-2 [&_svg:not([class*='size-'])]:size-6",
      },
      { variant: "tile", size: ["sm", "xs"], class: "text-ui-sm" },
      { variant: "tile", size: "default", class: "text-ui-sm sm:text-ui" },
      { variant: "tile", size: "lg", class: "text-ui" },
      // Tray items sit inside the track's 2px padding, so they lose 4px of height.
      { variant: "tray", size: "default", class: "h-7 min-w-7 rounded-control-md" },
      { variant: "tray", size: "sm", class: "h-6 min-w-6 rounded-control-sm" },
      { variant: "tray", size: "xs", class: "h-5 min-w-5 rounded-[min(var(--radius),6px)]" },
      { variant: "tray", size: "lg", class: "h-8 min-w-8" },
    ],
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ToggleVariantProps = VariantProps<typeof toggleVariants>;

export type ToggleProps = KobalteAttrs<Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">> &
  ToggleVariantProps & {
    pressed?: boolean;
    defaultPressed?: boolean;
    onChange?: (pressed: boolean) => void;
  };

/** A two-state button (bold on/off): `pressed` / `defaultPressed` / `onChange`. */
export function Toggle(props: ToggleProps) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <KToggle
      data-slot="toggle"
      data-variant={props.variant ?? "default"}
      data-size={props.size ?? "default"}
      class={cn(toggleVariants({ variant: props.variant, size: props.size }), props.class)}
      {...(rest as any)}
    />
  );
}

const ToggleGroupContext = createContext<ToggleVariantProps>({});

type GroupBase = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange">> &
  ToggleVariantProps & { disabled?: boolean; orientation?: "horizontal" | "vertical" };

export type ToggleGroupProps =
  | (GroupBase & { multiple?: false; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void })
  | (GroupBase & { multiple: true; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void });

/** A row of toggles sharing one value. Single choice by default; `multiple` for independent marks (bold, italic). */
export function ToggleGroup(props: ToggleGroupProps) {
  const rest = omit(props, "class", "variant", "size", "children");
  const variant = () => props.variant ?? "default";
  return (
    <KToggleGroup
      data-slot="toggle-group"
      data-variant={variant()}
      data-size={props.size ?? "default"}
      class={cn(
        "relative isolate inline-flex w-fit items-center gap-0.5 data-[orientation=vertical]:flex-col",
        variant() === "tray" && "rounded-lg bg-muted p-0.5",
        props.class,
      )}
      {...(rest as any)}
    >
      <ToggleGroupContext value={{ variant: props.variant, size: props.size }}>{props.children}</ToggleGroupContext>
      <Show when={!props.multiple && variant() !== "tile"}>
        <ToggleGroupFill variant={variant()} />
      </Show>
    </KToggleGroup>
  );
}

const FILL: Record<string, string> = {
  default: "bg-foreground/8",
  outline: "bg-secondary",
  tray: "bg-card shadow-raised",
};

/** The pressed fill of a single-choice group: one surface that springs to the pressed item. */
function ToggleGroupFill(props: { variant: string }) {
  let el!: HTMLSpanElement;
  onSettled(() => {
    const group = el.parentElement;
    if (!group) return;
    group.dataset.glide = "";
    const stop = trackSelected(group, el, () => group.querySelector<HTMLElement>('[data-slot="toggle-group-item"][data-pressed]'), ["data-pressed"]);
    return () => {
      stop();
      delete group.dataset.glide;
    };
  });
  return <span ref={el} aria-hidden="true" data-slot="toggle-group-fill" class={cn("pointer-events-none absolute top-0 left-0 -z-10 rounded-control opacity-0", FILL[props.variant])} />;
}

export type ToggleGroupItemProps = KobalteAttrs<JSX.ButtonHTMLAttributes<HTMLButtonElement>> &
  ToggleVariantProps & {
    value: string;
    /** Shown on hover and focus. Defaults to `aria-label`, which marks an icon-only item; `false` turns it off. */
    tooltip?: JSX.Element | false;
  };

export function ToggleGroupItem(props: ToggleGroupItemProps) {
  const ctx = useContext(ToggleGroupContext);
  const variant = () => props.variant ?? ctx.variant ?? "default";
  const size = () => props.size ?? ctx.size ?? "default";
  const rest = omit(props, "class", "variant", "size", "tooltip");
  return (
    <KToggleGroup.Item
      as={WithTooltip}
      tip={props.tooltip === false ? undefined : (props.tooltip ?? props["aria-label"])}
      data-slot="toggle-group-item"
      data-variant={variant()}
      data-size={size()}
      class={cn(
        toggleVariants({ variant: variant(), size: size() }),
        // The group's travelling fill takes over the pressed look.
        "in-data-glide:data-pressed:bg-transparent! in-data-glide:hover:data-pressed:bg-transparent!",
        variant() === "tray" && "in-data-glide:data-pressed:shadow-none!",
        props.class,
      )}
      {...(rest as any)}
    />
  );
}

/** The raised square that holds a `tile` item's glyph. */
export function ToggleGroupItemIcon(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return (
    <span
      data-slot="toggle-group-item-icon"
      aria-hidden="true"
      class={cn(
        "flex size-12 items-center justify-center rounded-2xl transition-[background-color,box-shadow] duration-standard ease-out group-hover/toggle:bg-foreground/5 group-data-pressed/toggle:bg-card group-data-pressed/toggle:shadow-raised",
        props.class,
      )}
      {...rest}
    />
  );
}
