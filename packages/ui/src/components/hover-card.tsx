import { Popover as KPopover } from "@kobalte/core/popover";
import type { JSX } from "@solidjs/web";
import { createContext, createSignal, omit, onCleanup, useContext } from "solid-js";
import { createExitHold } from "../lib/presence";
import { PopupGlide } from "../lib/glide";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * shortcut: built on the Popover primitive with our own hover timers, because Kobalte 2.1's
 * HoverCard creates a listener inside an effect callback, which Solid 2 rejects. It has no
 * pointer safe-triangle; the close delay covers the move from trigger to card. Upgrade to
 * the HoverCard primitive once it runs on Solid 2.
 */

type HoverCtx = { openSoon: () => void; closeSoon: () => void; cancel: () => void };
const HoverContext = createContext<HoverCtx>();

export type HoverCardProps = {
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** How long the pointer rests on the trigger before it opens, in ms. Default 600. */
  openDelay?: number;
  /** How long it stays after the pointer leaves trigger and card, in ms. Default 300. */
  closeDelay?: number;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** Gap between trigger and card in px. Default 8. */
  sideOffset?: number;
  /** Never opens. */
  disabled?: boolean;
};

/** A card that opens while a link is hovered or focused, for a glance before clicking. */
export function HoverCard(props: HoverCardProps) {
  const [inner, setInner] = createSignal(props.defaultOpen ?? false);
  const isOpen = () => !props.disabled && (props.open ?? inner());
  const setOpen = (next: boolean) => {
    if (props.disabled || next === isOpen()) return;
    setInner(next);
    props.onOpenChange?.(next);
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => clearTimeout(timer);
  const later = (next: boolean, ms: number) => {
    cancel();
    timer = setTimeout(() => setOpen(next), ms);
  };
  onCleanup(cancel);
  const exiting = createExitHold(isOpen);
  const ctx: HoverCtx = {
    openSoon: () => (isOpen() ? cancel() : later(true, props.openDelay ?? 350)),
    closeSoon: () => (isOpen() ? later(false, props.closeDelay ?? 160) : cancel()),
    cancel,
  };
  const placement = () => {
    const side = props.side ?? "bottom";
    const align = props.align ?? "center";
    return (align === "center" ? side : `${side}-${align}`) as "bottom";
  };
  return (
    <HoverContext value={ctx}>
      <KPopover open={isOpen()} onOpenChange={setOpen} forceMount={exiting()} placement={placement()} gutter={props.sideOffset ?? 8} overflowPadding={8} modal={false}>
        {props.children}
      </KPopover>
    </HoverContext>
  );
}

export type HoverCardTriggerProps = KobalteAttrs<JSX.AnchorHTMLAttributes<HTMLAnchorElement>> & {
  /** `plain` drops the link styling, for a Button or custom element passed as `as`. Default "link". */
  variant?: "link" | "plain";
  as?: any;
  [key: string]: unknown;
};

/** The link that opens the card. */
export function HoverCardTrigger(props: HoverCardTriggerProps) {
  const ctx = useContext(HoverContext)!;
  const rest = omit(props, "class", "variant");
  const pointer = (e: PointerEvent, fn: () => void) => e.pointerType !== "touch" && fn();
  return (
    <KPopover.Anchor
      as="a"
      data-slot="hover-card-trigger"
      onPointerEnter={(e: PointerEvent) => pointer(e, ctx.openSoon)}
      onPointerLeave={(e: PointerEvent) => pointer(e, ctx.closeSoon)}
      onFocus={ctx.openSoon}
      onBlur={ctx.closeSoon}
      class={cn(
        (props.variant ?? "link") === "link" &&
          "rounded-2xs font-medium text-foreground underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-key:focus-underline",
        props.class,
      )}
      {...rest}
    />
  );
}

export function HoverCardContent(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const ctx = useContext(HoverContext)!;
  const rest = omit(props, "class", "children");
  return (
    <KPopover.Portal>
      <KPopover.Content
        data-slot="hover-card-content"
        // A preview, not a dialog: leave focus on the trigger.
        role={undefined}
        onPointerEnter={ctx.cancel}
        onPointerLeave={(e: PointerEvent) => e.pointerType !== "touch" && ctx.closeSoon()}
        class={cn(
          "z-50 flex w-72 max-w-[calc(100vw-1rem)] origin-(--kb-popover-content-transform-origin) flex-col gap-2.5 frame-overlay border border-border surface-overlay shadow-surface p-3 text-ui text-popover-foreground outline-none",
          "motion-safe:data-expanded:animate-in motion-safe:data-expanded:fade-in-0 motion-safe:data-expanded:duration-150 motion-safe:data-expanded:ease-out",
          "motion-safe:data-closed:animate-out motion-safe:data-closed:fade-out-0 motion-safe:data-closed:duration-100",
          props.class,
        )}
        {...rest}
      >
        <PopupGlide />
        {props.children}
      </KPopover.Content>
    </KPopover.Portal>
  );
}
