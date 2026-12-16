import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/*
 * What a list, table or page shows when there is nothing in it yet: an icon, one line saying what
 * is missing, one line on what to do, and the action. Compose the parts, or pass `icon`, `title`,
 * `description` and `action` for the common layout.
 *
 *   <EmptyState icon={<InboxIcon />} title="No invoices yet" description="Invoices appear here after the first charge."
 *     action={<Button size="sm">Create invoice</Button>} />
 */
export const emptyStateVariants = cva("flex w-full flex-col items-center justify-center gap-1 text-center text-ui", {
  variants: {
    variant: {
      /** Bare: sits inside a card or table that already has a surface. */
      default: "",
      /** Dashed outline: a drop zone or a page-level placeholder. */
      outline: "rounded-xl border border-dashed border-border-strong",
      /** Quiet translucent fill. */
      muted: "rounded-xl bg-muted",
    },
    size: {
      xs: "min-h-14 gap-1 px-3 py-3 text-ui-xs text-muted-foreground",
      sm: "px-4 py-6",
      default: "px-6 py-10",
      lg: "px-6 py-16",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export type EmptyStateProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> &
  VariantProps<typeof emptyStateVariants> & {
    /** Glyph shown in a raised chip above the title. */
    icon?: JSX.Element;
    /** What is empty, e.g. "No schedules yet". */
    title?: JSX.Element;
    /** One line on what will show up here, or how to get there. */
    description?: JSX.Element;
    /** The first step, usually a small Button; several sit in a row and wrap. */
    action?: JSX.Element;
    /** Fill the parent's height and centre in it, for a list area that keeps its size. */
    tall?: boolean;
  };

export function EmptyState(props: EmptyStateProps) {
  const rest = omit(props, "class", "variant", "size", "icon", "title", "description", "action", "tall", "children");
  return (
    <div
      data-slot="empty-state"
      class={cn(emptyStateVariants({ variant: props.variant, size: props.size }), props.tall && "h-full min-h-full flex-1", props.class)}
      {...rest}
    >
      <Show when={props.icon}>
        <EmptyStateIcon>{props.icon}</EmptyStateIcon>
      </Show>
      <Show when={props.title}>
        <EmptyStateTitle>{props.title}</EmptyStateTitle>
      </Show>
      <Show when={props.description}>
        <EmptyStateDescription>{props.description}</EmptyStateDescription>
      </Show>
      {props.children}
      <Show when={props.action}>
        <EmptyStateActions>{props.action}</EmptyStateActions>
      </Show>
    </div>
  );
}

/** The glyph, in a neutral raised chip (40px, icon 20px). */
export function EmptyStateIcon(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="empty-state-icon"
      aria-hidden="true"
      class={cn("mb-3 grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted-foreground shadow-raised [&_svg]:size-5", props.class)}
      {...rest}
    />
  );
}

export function EmptyStateTitle(props: JSX.HTMLAttributes<HTMLHeadingElement>) {
  const rest = omit(props, "class");
  return <h3 data-slot="empty-state-title" class={cn("font-heading text-ui-lg font-semibold icon-bold text-balance", props.class)} {...rest} />;
}

export function EmptyStateDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class");
  return <p data-slot="empty-state-description" class={cn("max-w-sm text-ui text-balance text-muted-foreground", props.class)} {...rest} />;
}

export function EmptyStateActions(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="empty-state-actions" class={cn("mt-4 flex flex-wrap items-center justify-center gap-2", props.class)} {...rest} />;
}
