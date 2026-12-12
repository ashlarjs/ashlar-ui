import type { JSX } from "@solidjs/web";
import { Show, createContext, createEffect, createSignal, omit, onSettled, untrack, useContext } from "solid-js";
import { animate } from "motion";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircleIcon, CheckCircleIcon, InfoIcon, WarningIcon, XIcon } from "../icons";
import { cn } from "../lib/utils";
import { DURATION, EASE_OUT, FADE_REDUCED, reducedMotion } from "../lib/motion";

/*
 * A quiet bordered card: the tone lives on the icon (and on the text for destructive), never on
 * a filled wash, so a page with several alerts stays calm. Title and description share one column
 * beside a 16px icon; actions and the close button sit at the end of the first line.
 */
export const alertVariants = cva("relative flex w-full items-start border bg-card text-card-foreground [&>[data-slot=alert-icon]]:mt-0.5", {
  variants: {
    variant: {
      default: "border-border [&>[data-slot=alert-icon]]:text-foreground",
      info: "border-border [&>[data-slot=alert-icon]]:text-primary-text",
      success: "border-border [&>[data-slot=alert-icon]]:text-success-text",
      warning: "border-border [&>[data-slot=alert-icon]]:text-warning-text",
      destructive:
        "border-border text-destructive-text [&>[data-slot=alert-icon]]:text-destructive-text [&_[data-slot=alert-description]]:text-destructive-text/80",
    },
    size: {
      sm: "gap-2.5 rounded-lg px-3 py-2.5 text-ui",
      default: "gap-3 rounded-xl px-4 py-3 text-ui",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export type AlertVariant = NonNullable<VariantProps<typeof alertVariants>["variant"]>;
export type AlertSize = NonNullable<VariantProps<typeof alertVariants>["size"]>;

type AlertContextValue = {
  open: () => boolean;
  variant: () => AlertVariant;
  size: () => AlertSize;
  setOpen: (open: boolean) => void;
  dismiss: () => void;
};

const AlertContext = createContext<AlertContextValue | null>(null);

/** The enclosing Alert's state, for custom parts. */
export function useAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlert must be used within <Alert>");
  return ctx;
}

const defaultIcon = {
  default: InfoIcon,
  info: InfoIcon,
  success: CheckCircleIcon,
  warning: WarningIcon,
  destructive: AlertCircleIcon,
} as const;

const HIDDEN = { opacity: 0, height: "0px", scale: 0.96, filter: "blur(2px)" };
const SHOWN_TRANSITION = { duration: DURATION.standard, ease: EASE_OUT } as const;
/** Exits run a step faster and get out of the way. */
const EXIT_TRANSITION = { duration: DURATION.quick, ease: [0.4, 0, 1, 1] } as const;

export type AlertProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "role"> & {
  variant?: AlertVariant;
  /** `sm` tightens the padding, for alerts inside cards and forms. */
  size?: AlertSize;
  /** Controlled visibility. Hiding animates the alert out (height collapses, surface fades). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Defaults to "alert" for warning and destructive, "status" otherwise. */
  role?: "alert" | "status";
  /** Classes for the inner surface row (the outer element only animates height). */
  contentClass?: string;
};

/**
 * Inline callout. Compose with AlertIcon, AlertContent (AlertTitle + AlertDescription), AlertAction
 * and AlertClose. Appears and dismisses with a soft height and scale animation; fades under reduced motion.
 */
export function Alert(props: AlertProps) {
  const rest = omit(props, "class", "contentClass", "variant", "size", "open", "defaultOpen", "onOpenChange", "role", "children");
  const [inner, setInner] = createSignal(props.defaultOpen ?? true);
  const open = () => (props.open !== undefined ? props.open : inner());
  const variant = () => props.variant ?? "default";
  const size = () => props.size ?? "default";
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInner(next);
    props.onOpenChange?.(next);
  };
  // Stays true while the exit animation runs.
  const [mounted, setMounted] = createSignal(untrack(open));
  let el: HTMLDivElement | undefined;
  let settled = false;
  onSettled(() => {
    settled = true;
  });

  createEffect(open, (next) => {
    if (next) {
      setMounted(true);
      return;
    }
    if (!el) {
      setMounted(false);
      return;
    }
    const node = el;
    const a = reducedMotion()
      ? animate(node, { opacity: 0 }, FADE_REDUCED)
      : animate(node, HIDDEN, EXIT_TRANSITION);
    void a.then(() => setMounted(false));
    return () => a.stop();
  });

  /* Animate in when shown after the first render (not on page load). An effect here rather than in
     the ref, since a ref callback cannot create effects. */
  createEffect(mounted, (shown) => {
    const node = el;
    if (!shown || !settled || !node) return;
    const a = reducedMotion()
      ? animate(node, { opacity: [0, 1] }, FADE_REDUCED)
      : animate(
          node,
          { opacity: [0, 1], height: ["0px", `${node.scrollHeight}px`], scale: [0.96, 1], filter: ["blur(2px)", "blur(0px)"] },
          SHOWN_TRANSITION,
        );
    void a.then(() => (node.style.height = ""));
    return () => a.stop();
  });

  const ctx: AlertContextValue = { open, variant, size, setOpen, dismiss: () => setOpen(false) };
  return (
    <AlertContext value={ctx}>
      <Show when={mounted()}>
        <div
          ref={(node: HTMLDivElement) => {
            el = node;
          }}
          data-slot="alert"
          data-variant={variant()}
          data-size={size()}
          role={props.role ?? (variant() === "warning" || variant() === "destructive" ? "alert" : "status")}
          class={cn("-mx-1 origin-top overflow-hidden", props.class)}
          {...rest}
        >
          {/* Padding lives inside (room for the raised shadow) so height collapses to a true 0. */}
          <div class="px-1 pt-px pb-1">
            <div data-slot="alert-surface" class={cn(alertVariants({ variant: variant(), size: size() }), props.contentClass)}>
              {props.children}
            </div>
          </div>
        </div>
      </Show>
    </AlertContext>
  );
}

/** The variant's icon, tinted by the variant, unless children are given. */
export function AlertIcon(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  const { variant } = useAlert();
  return (
    <span
      data-slot="alert-icon"
      aria-hidden="true"
      class={cn("flex size-4 shrink-0 items-center justify-center [&_svg]:size-4", props.class)}
      {...rest}
    >
      {props.children ?? defaultIcon[variant()]({})}
    </span>
  );
}

/** Wraps title and description so they stack beside the icon. */
export function AlertContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="alert-content" class={cn("flex min-w-0 flex-1 flex-col gap-0.5", props.class)} {...rest} />;
}

export function AlertTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="alert-title" class={cn("leading-5 font-medium", props.class)} {...rest} />;
}

export function AlertDescription(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="alert-description"
      class={cn("text-ui-sm leading-5 text-muted-foreground [&_a]:underline [&_a]:underline-offset-3", props.class)}
      {...rest}
    />
  );
}

/** End-aligned slot for buttons ("Undo", "Review"). */
export function AlertAction(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="alert-action" class={cn("-my-0.5 ms-auto flex shrink-0 items-center gap-1.5 self-start", props.class)} {...rest} />;
}

/** Dismiss button; closes the parent Alert with its exit animation. */
export function AlertClose(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const rest = omit(props, "class", "children", "onClick", "aria-label");
  const { dismiss, size } = useAlert();
  return (
    <button
      type="button"
      data-slot="alert-close"
      aria-label={props["aria-label"] ?? "Dismiss"}
      onClick={(e) => {
        if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(e);
        if (!e.defaultPrevented) dismiss();
      }}
      class={cn(
        size() === "sm" ? "-my-0.5 -me-1 size-6" : "-my-1 -me-1.5 size-7",
        "flex shrink-0 cursor-pointer items-center justify-center self-start rounded-control text-muted-foreground transition-colors duration-quick ease-out outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5",
        props.class,
      )}
      {...rest}
    >
      {props.children ?? <XIcon />}
    </button>
  );
}
