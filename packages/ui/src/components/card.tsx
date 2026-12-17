import type { JSX, ValidComponent } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/**
 * `variant="inset"` is the two-layer card: a quiet tinted frame (6px padding) that holds an inset
 * CardPanel. Use it to present something (a demo, image, code, a featured plan); keep dense dashboard
 * cards on the default variant. Radii stay concentric: the frame publishes radius − 6px and the panel
 * takes it (`rounded-inner`). `muted` uses a quiet secondary fill, and `outline` is a hairline with
 * no fill or shadow (cards on a card). `size` sets the shared spacing (sm 14px, default 20px, lg 24px) every part reads.
 * `interactive` is for a card that is one link or button as a whole (`as="a"`): the shadow steps up on
 * hover and keyboard focus shows the ring.
 */
export const CARD_TARGET_CLASS = "after:absolute after:inset-0";

export const cardVariants = cva(
  "group/card relative flex flex-col gap-(--card-spacing) overflow-hidden rounded-2xl py-(--card-spacing) text-ui text-card-foreground",
  {
    variants: {
      variant: {
        default: "surface-card",
        muted: "bg-well",
        outline: "bg-transparent",
        inset: "frame-2xl frame-inset-1.5 gap-0 rounded-2xl surface-tray p-1.5 dark:bg-card!",
      },
      bordered: {
        true: "border border-border",
        false: "border-0! [--frame-b:0px]",
      },
      size: {
        sm: "[--card-spacing:--spacing(3.5)]",
        default: "[--card-spacing:--spacing(5)]",
        lg: "[--card-spacing:--spacing(6)]",
      },
      interactive: {
        true: "cursor-pointer outline-none transition-[background-color,border-color,transform] duration-quick ease-ash hover:border-border-strong hover:bg-card/90 focus-key:focus-border motion-safe:active:scale-[0.985]",
        false: "",
      },
      selected: {
        true: "border-border-strong ring-1 ring-inset ring-foreground/15",
        false: "",
      },
    },
    compoundVariants: [
      { variant: "outline", interactive: true, class: "hover:border-border-strong hover:bg-card/50" },
      { variant: "muted", interactive: true, class: "hover:bg-secondary" },
      { variant: "muted", bordered: true, class: "border-border-subtle" },
      { variant: "inset", bordered: true, class: "[--frame-b:1px]" },
    ],
    defaultVariants: { variant: "default", size: "default", interactive: false, selected: false },
  },
);

export type CardProps = JSX.HTMLAttributes<HTMLElement> &
  VariantProps<typeof cardVariants> & { as?: ValidComponent; href?: string; rel?: string; target?: string };

export function Card(props: CardProps) {
  const rest = omit(props, "class", "variant", "bordered", "size", "interactive", "selected", "as");
  const Tag = dynamic(() => props.as ?? "div");
  const bordered = () => props.bordered ?? true;
  return (
    <Tag
      data-slot="card"
      data-size={props.size ?? "default"}
      data-variant={props.variant ?? "default"}
      data-bordered={bordered() ? "" : undefined}
      data-selected={props.selected ? "" : undefined}
      class={cn(
        cardVariants({
          size: props.size,
          variant: props.variant,
          bordered: bordered(),
          interactive: props.interactive,
          selected: props.selected,
        }),
        props.class,
      )}
      {...rest}
    />
  );
}

type DivProps = JSX.HTMLAttributes<HTMLDivElement>;

function part(slot: string, base: string) {
  return (props: DivProps) => {
    const rest = omit(props, "class");
    return <div data-slot={slot} class={cn(base, props.class)} {...rest} />;
  };
}

/** The clean inner surface of an inset Card. */
export const CardPanel = part(
  "card-panel",
  "flex flex-1 flex-col gap-(--card-spacing) overflow-hidden border-0! surface-panel py-[calc(var(--card-spacing)-var(--frame-p))] dark:bg-[color-mix(in_oklab,var(--background)_80%,var(--card))]!",
);
export const CardHeader = part(
  "card-header",
  "grid auto-rows-min items-start gap-1.5 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-(--card-spacing)",
);
export const CardTitle = part(
  "card-title",
  "font-heading text-ui-lg leading-snug font-semibold icon-bold group-data-[size=sm]/card:text-ui",
);
export const CardDescription = part("card-description", "text-ui leading-relaxed text-pretty text-muted-foreground");
export const CardAction = part("card-action", "col-start-2 row-span-2 row-start-1 self-start justify-self-end");
export const CardFooter = part("card-footer", "flex items-center gap-2 px-(--card-spacing) [.border-t]:pt-(--card-spacing)");

export type CardContentProps = DivProps & {
  /** Turns prose styles back on for this content inside a `typeset` container (or names a preset). */
  typeset?: boolean | "docs" | "reading" | "chat";
};

export function CardContent(props: CardContentProps) {
  const rest = omit(props, "class", "typeset");
  return (
    <div
      data-slot="card-content"
      data-typeset={props.typeset === true ? "" : props.typeset || undefined}
      class={cn("px-(--card-spacing)", props.class)}
      {...rest}
    />
  );
}
