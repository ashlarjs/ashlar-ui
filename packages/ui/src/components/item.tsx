import type { JSX, ValidComponent } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { omit } from "solid-js";
import { cva } from "class-variance-authority";
import { cn } from "../lib/utils";

/*
 * Item: one row of content. Media at the start, a title and a description, then actions or meta
 * at the end. For settings-like lists, file and member rows, notifications: anything that is a
 * row but not a menu entry or a table line. Group rows with ItemGroup; for long or selectable
 * lists, render them in List.
 *
 *   <Item>
 *     <ItemMedia variant="icon"><FolderIcon /></ItemMedia>
 *     <ItemContent>
 *       <ItemTitle>Design</ItemTitle>
 *       <ItemDescription>24 files</ItemDescription>
 *     </ItemContent>
 *     <ItemActions><Button size="sm" variant="secondary">Open</Button></ItemActions>
 *   </Item>
 *
 * `href` renders a link, `interactive` a button: the whole row is then one control, with a hover
 * fill and a focus highlight. Keep other controls out of such a row.
 */

export const itemVariants = cva(
  "group/item flex w-full min-w-0 items-center text-start text-ui text-foreground outline-none [-webkit-tap-highlight-color:transparent]",
  {
    variants: {
      variant: {
        plain: "",
        muted: "bg-secondary",
        outline: "shadow-[inset_0_0_0_1px_var(--border)]",
      },
      size: {
        default: "min-h-12 gap-3 rounded-control px-3 py-2.5",
        sm: "min-h-9 gap-2.5 rounded-control-md px-2.5 py-1.5",
      },
    },
    defaultVariants: { variant: "plain", size: "default" },
  },
);

export type ItemProps = JSX.HTMLAttributes<HTMLElement> & {
  /** `plain` (no fill), `muted` (a quiet fill) or `outline` (a hairline, for a row that needs attention). Default `plain`. */
  variant?: "plain" | "muted" | "outline";
  /** `default` for a title with a description, `sm` for dense one-line rows. */
  size?: "default" | "sm";
  /** Render as another element or component. */
  as?: ValidComponent;
  /** Renders a link: the whole row navigates. */
  href?: string;
  target?: string;
  rel?: string;
  /** The whole row is one control: a `<button>` unless `as` or `href` says otherwise. */
  interactive?: boolean;
  disabled?: boolean;
};

export function Item(props: ItemProps) {
  const rest = omit(props, "class", "variant", "size", "as", "interactive", "disabled");
  const interactive = () => props.interactive || props.href !== undefined;
  const Tag = dynamic(() => props.as ?? (props.href !== undefined ? "a" : props.interactive ? "button" : "div"));
  const native = () => !props.as && props.href === undefined && props.interactive;
  return (
    <Tag
      data-slot="item"
      data-variant={props.variant ?? "plain"}
      data-size={props.size ?? "default"}
      data-disabled={props.disabled ? "" : undefined}
      type={native() ? "button" : undefined}
      disabled={native() ? props.disabled : undefined}
      aria-disabled={props.disabled && !native() ? "true" : undefined}
      class={cn(
        itemVariants({ variant: props.variant, size: props.size }),
        interactive() &&
          "cursor-pointer transition-colors duration-instant hover:bg-foreground/6 focus-key:bg-focus-highlight active:bg-foreground/8 data-[variant=muted]:hover:bg-foreground/8",
        props.disabled && "pointer-events-none opacity-64",
        props.class,
      )}
      {...rest}
    />
  );
}

/** Leading media: an icon in a tile, an image, or anything (an avatar) as is. */
export function ItemMedia(props: JSX.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "icon" | "image" }) {
  const rest = omit(props, "class", "variant");
  return (
    <div
      data-slot="item-media"
      data-variant={props.variant ?? "default"}
      class={cn(
        "flex shrink-0 items-center justify-center",
        props.variant === "icon" &&
          "size-8 rounded-control-md bg-secondary text-muted-foreground group-data-[size=sm]/item:size-6 group-data-[size=sm]/item:rounded-control-sm [&_svg:not([class*='size-'])]:size-4 group-data-[size=sm]/item:[&_svg:not([class*='size-'])]:size-3.5",
        props.variant === "image" &&
          "size-10 overflow-hidden rounded-control group-data-[size=sm]/item:size-7 group-data-[size=sm]/item:rounded-control-md [&_img]:size-full [&_img]:object-cover",
        props.class,
      )}
      {...rest}
    />
  );
}

/** Title and description; takes the room between media and actions. */
export function ItemContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="item-content" class={cn("flex min-w-0 flex-1 flex-col gap-0.5", props.class)} {...rest} />;
}

export function ItemTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="item-title"
      class={cn("flex min-w-0 items-center gap-2 truncate text-ui leading-snug font-medium text-foreground", props.class)}
      {...rest}
    />
  );
}

export function ItemDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class");
  return <p data-slot="item-description" class={cn("line-clamp-2 text-ui-sm text-pretty text-muted-foreground", props.class)} {...rest} />;
}

/** Trailing controls or meta (a time, a count, a chevron). */
export function ItemActions(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="item-actions"
      class={cn("flex shrink-0 items-center gap-2 text-ui-sm text-muted-foreground tabular-nums [&_svg:not([class*='size-'])]:size-4", props.class)}
      {...rest}
    />
  );
}

/** A column of items. Give it `role="list"` (and the items `role="listitem"`) when it reads as a list. */
export function ItemGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="item-group" class={cn("flex min-w-0 flex-col gap-0.5", props.class)} {...rest} />;
}

/** A hairline between items, inset to the text. */
export function ItemSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="item-separator" role="separator" class={cn("mx-3 my-0.5 h-px shrink-0 bg-border", props.class)} {...rest} />;
}
